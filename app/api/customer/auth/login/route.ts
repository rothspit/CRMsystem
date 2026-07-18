import { NextRequest, NextResponse } from 'next/server'
import { normalizePhone, publicCustomer } from '@/lib/customer-auth'
import { loginCustomer } from '@/lib/customer-store'
import { setCustomerSessionCookie } from '@/lib/customer-session-cookie'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { ensureCustomerSession } from '@/lib/chat-store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const phone = typeof body.phone === 'string' ? body.phone : ''
    const password = typeof body.password === 'string' ? body.password : ''
    const ip = clientIp(request)
    const phoneKey = normalizePhone(phone) || 'unknown'

    if (!rateLimit(`login:${ip}:${phoneKey}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'しばらく時間をおいて再度お試しください' },
        { status: 429 },
      )
    }

    const result = await loginCustomer({ phone, password })
    if (!result) {
      return NextResponse.json(
        { error: '電話番号またはパスワードが正しくありません' },
        { status: 401 },
      )
    }

    await ensureCustomerSession({
      phone: result.customer.phone,
      customerName: result.customer.name,
    })

    const res = NextResponse.json({
      success: true,
      customer: publicCustomer(result.customer),
    })
    setCustomerSessionCookie(res, result.token)
    return res
  } catch (error) {
    console.error('[customer/login]', error)
    return NextResponse.json({ error: 'ログインに失敗しました' }, { status: 500 })
  }
}
