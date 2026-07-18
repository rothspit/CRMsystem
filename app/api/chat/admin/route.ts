import { NextRequest, NextResponse } from 'next/server'
import {
  addMessage,
  listMessages,
  listSessions,
  markSessionRead,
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
  if (sessionId) {
    const messages = await listMessages(sessionId)
    await markSessionRead(sessionId)
    return NextResponse.json({ messages })
  }

  const sessions = await listSessions()
  return NextResponse.json({ sessions })
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized()

  try {
    const body = await request.json()
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
    const content = typeof body.content === 'string' ? body.content : ''

    if (!/^[a-zA-Z0-9_-]{8,80}$/.test(sessionId)) {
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
    console.error('[chat/admin]', error)
    return NextResponse.json({ error: '送信に失敗しました' }, { status: 500 })
  }
}
