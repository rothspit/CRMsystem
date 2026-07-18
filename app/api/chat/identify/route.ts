import { NextRequest, NextResponse } from 'next/server'
import { identifyCustomer, isValidSessionId } from '@/lib/chat-store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const phone = typeof body.phone === 'string' ? body.phone : ''
    const customerName = typeof body.customerName === 'string' ? body.customerName : undefined
    const pin = typeof body.pin === 'string' ? body.pin : undefined
    const fromSessionId =
      typeof body.fromSessionId === 'string' && isValidSessionId(body.fromSessionId)
        ? body.fromSessionId
        : undefined

    const result = await identifyCustomer({
      phone,
      customerName,
      pin,
      fromSessionId,
    })

    return NextResponse.json({
      success: true,
      sessionId: result.session.session_id,
      session: result.session,
      merged: result.merged,
    })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'failed'
    if (msg === 'invalid_phone') {
      return NextResponse.json({ error: '電話番号を正しく入力してください' }, { status: 400 })
    }
    if (msg === 'invalid_pin') {
      return NextResponse.json({ error: '暗証番号は4桁の数字です' }, { status: 400 })
    }
    if (msg === 'pin_required') {
      return NextResponse.json({ error: '暗証番号の入力が必要です', code: 'pin_required' }, { status: 401 })
    }
    if (msg === 'pin_mismatch') {
      return NextResponse.json({ error: '暗証番号が違います', code: 'pin_mismatch' }, { status: 401 })
    }
    console.error('[chat/identify]', error)
    return NextResponse.json({ error: '顧客情報の確認に失敗しました' }, { status: 500 })
  }
}
