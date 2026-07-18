import { NextRequest, NextResponse } from 'next/server'
import { publicCustomer } from '@/lib/customer-auth'
import { registerCustomer } from '@/lib/customer-store'
import { setCustomerSessionCookie } from '@/lib/customer-session-cookie'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { ensureCustomerSession, identifyCustomer, isValidSessionId } from '@/lib/chat-store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const ip = clientIp(request)
    if (!rateLimit(`register:${ip}`, 8, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'しばらく時間をおいて再度お試しください' },
        { status: 429 },
      )
    }

    const body = await request.json()
    const phone = typeof body.phone === 'string' ? body.phone : ''
    const password = typeof body.password === 'string' ? body.password : ''
    const name = typeof body.name === 'string' ? body.name : undefined
    const fromSessionId =
      typeof body.fromSessionId === 'string' &&
      isValidSessionId(body.fromSessionId) &&
      !body.fromSessionId.startsWith('c_')
        ? body.fromSessionId
        : undefined

    const { customer, token } = await registerCustomer({ phone, password, name })

    // Prepare chat thread bound to this customer (optionally merge anonymous history)
    await ensureCustomerSession({
      phone: customer.phone,
      customerName: customer.name,
    })
    if (fromSessionId) {
      await identifyCustomer({
        phone: customer.phone,
        customerName: customer.name,
        fromSessionId,
      }).catch(() => undefined)
    }

    const res = NextResponse.json({
      success: true,
      customer: publicCustomer(customer),
    })
    setCustomerSessionCookie(res, token)
    return res
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'failed'
    if (msg === 'invalid_phone') {
      return NextResponse.json({ error: '電話番号を正しく入力してください' }, { status: 400 })
    }
    if (msg === 'invalid_password') {
      return NextResponse.json(
        { error: 'パスワードは8文字以上で設定してください' },
        { status: 400 },
      )
    }
    if (msg === 'phone_taken') {
      // Avoid confirming exact account existence wording that helps attackers much;
      // still actionable for the real user.
      return NextResponse.json(
        { error: 'この電話番号は登録済みです。ログインしてください' },
        { status: 409 },
      )
    }
    console.error('[customer/register]', error)
    return NextResponse.json({ error: '登録に失敗しました' }, { status: 500 })
  }
}
