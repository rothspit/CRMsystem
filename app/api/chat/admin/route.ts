import { NextRequest, NextResponse } from 'next/server'
import {
  addMessage,
  ensureCustomerSession,
  getSession,
  isValidSessionId,
  listMessages,
  listSessions,
  markSessionRead,
  updateSessionCustomer,
} from '@/lib/chat-store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function isAuthorized(request: NextRequest): boolean {
  const header = request.headers.get('authorization')
  if (!header?.startsWith('Basic ')) return false
  try {
    const decoded = atob(header.slice(6))
    const sep = decoded.indexOf(':')
    if (sep < 0) return false
    const user = decoded.slice(0, sep)
    const pass = decoded.slice(sep + 1)
    const validUser = process.env.BASIC_AUTH_USER || 'admin'
    const validPass = process.env.BASIC_AUTH_PASS || 'password'
    return user === validUser && pass === validPass
  } catch {
    return false
  }
}

function unauthorized() {
  return new NextResponse('Auth Required.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Admin Area"' },
  })
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized()

  const sessionId = request.nextUrl.searchParams.get('sessionId')?.trim()
  const q = request.nextUrl.searchParams.get('q') || undefined

  if (sessionId) {
    if (!isValidSessionId(sessionId)) {
      return NextResponse.json({ error: 'sessionId invalid' }, { status: 400 })
    }
    const [messages, session] = await Promise.all([
      listMessages(sessionId),
      getSession(sessionId),
    ])
    await markSessionRead(sessionId)
    return NextResponse.json({
      messages,
      session: session
        ? {
            ...session,
            pin: undefined,
            has_pin: Boolean(session.pin),
          }
        : null,
    })
  }

  const sessions = await listSessions(q)
  return NextResponse.json({ sessions })
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized()

  try {
    const body = await request.json()
    const action = typeof body.action === 'string' ? body.action : 'message'

    if (action === 'open_customer') {
      const session = await ensureCustomerSession({
        phone: typeof body.phone === 'string' ? body.phone : '',
        customerName: typeof body.customerName === 'string' ? body.customerName : undefined,
      })
      return NextResponse.json({ success: true, session, sessionId: session.session_id })
    }

    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
    const content = typeof body.content === 'string' ? body.content : ''

    if (!isValidSessionId(sessionId)) {
      return NextResponse.json({ error: 'sessionId invalid' }, { status: 400 })
    }

    const message = await addMessage({ sessionId, content, sender: 'staff' })
    await markSessionRead(sessionId)
    return NextResponse.json({ success: true, message })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'failed'
    if (msg === 'empty_message') {
      return NextResponse.json({ error: 'メッセージを入力してください' }, { status: 400 })
    }
    if (msg === 'invalid_phone') {
      return NextResponse.json({ error: '電話番号を正しく入力してください' }, { status: 400 })
    }
    console.error('[chat/admin]', error)
    return NextResponse.json({ error: '送信に失敗しました' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized()

  try {
    const body = await request.json()
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
    if (!isValidSessionId(sessionId)) {
      return NextResponse.json({ error: 'sessionId invalid' }, { status: 400 })
    }

    const session = await updateSessionCustomer({
      sessionId,
      phone: typeof body.phone === 'string' ? body.phone : undefined,
      customerName: typeof body.customerName === 'string' ? body.customerName : undefined,
      notes: typeof body.notes === 'string' ? body.notes : undefined,
      pin:
        body.pin === null
          ? null
          : typeof body.pin === 'string'
            ? body.pin
            : undefined,
    })

    return NextResponse.json({ success: true, session, sessionId: session.session_id })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'failed'
    if (msg === 'not_found') {
      return NextResponse.json({ error: 'セッションが見つかりません' }, { status: 404 })
    }
    if (msg === 'invalid_phone') {
      return NextResponse.json({ error: '電話番号を正しく入力してください' }, { status: 400 })
    }
    if (msg === 'invalid_pin') {
      return NextResponse.json({ error: '暗証番号は4桁の数字です' }, { status: 400 })
    }
    console.error('[chat/admin PATCH]', error)
    return NextResponse.json({ error: '更新に失敗しました' }, { status: 500 })
  }
}
