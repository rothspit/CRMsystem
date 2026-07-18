import { NextRequest, NextResponse } from 'next/server'
import { addMessage, listMessages } from '@/lib/chat-store'
import { notifyStaffNewChatMessage } from '@/lib/chat-notify'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function cleanSessionId(raw: string | null): string | null {
  if (!raw) return null
  const id = raw.trim()
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(id)) return null
  return id
}

export async function GET(request: NextRequest) {
  const sessionId = cleanSessionId(request.nextUrl.searchParams.get('sessionId'))
  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId required' }, { status: 400 })
  }

  const messages = await listMessages(sessionId)
  return NextResponse.json({ messages })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const sessionId = cleanSessionId(typeof body.sessionId === 'string' ? body.sessionId : null)
    const content = typeof body.content === 'string' ? body.content : ''
    const sender = body.sender === 'staff' ? 'staff' : 'user'

    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId required' }, { status: 400 })
    }

    // Public endpoint: customers can only post as user
    if (sender !== 'user') {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 })
    }

    const message = await addMessage({ sessionId, content, sender: 'user' })

    // Fire-and-forget notification
    void notifyStaffNewChatMessage({
      message: message.content,
      sessionId,
    }).catch((err) => console.error('[chat/notify]', err))

    return NextResponse.json({ success: true, message })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'failed'
    if (msg === 'empty_message') {
      return NextResponse.json({ error: 'メッセージを入力してください' }, { status: 400 })
    }
    if (msg === 'message_too_long') {
      return NextResponse.json({ error: 'メッセージが長すぎます' }, { status: 400 })
    }
    console.error('[chat/messages]', error)
    return NextResponse.json({ error: '送信に失敗しました' }, { status: 500 })
  }
}
