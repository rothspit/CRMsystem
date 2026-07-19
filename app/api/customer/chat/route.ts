import { NextRequest, NextResponse } from 'next/server'
import { CUSTOMER_SESSION_COOKIE } from '@/lib/customer-auth'
import { getCustomerBySession } from '@/lib/customer-store'
import {
  addMessage,
  customerSessionId,
  ensureCustomerSession,
  listMessages,
} from '@/lib/chat-store'
import { notifyStaffNewChatMessage } from '@/lib/chat-notify'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

async function requireCustomer(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value
  return getCustomerBySession(token)
}

export async function GET(request: NextRequest) {
  const customer = await requireCustomer(request)
  if (!customer) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 })
  }

  const sessionId = customerSessionId(customer.phone)
  await ensureCustomerSession({
    phone: customer.phone,
    customerName: customer.name,
  })
  const messages = await listMessages(sessionId)
  const etag = `"${sessionId}:${messages.length}:${messages[messages.length - 1]?.id || 'empty'}"`
  if (request.headers.get('if-none-match') === etag) {
    return new NextResponse(null, {
      status: 304,
      headers: { ETag: etag, 'Cache-Control': 'private, no-cache' },
    })
  }

  return NextResponse.json(
    {
      messages,
      customer: {
        phone: customer.phone,
        name: customer.name || '',
      },
    },
    {
      headers: {
        ETag: etag,
        'Cache-Control': 'private, no-cache',
      },
    },
  )
}

export async function POST(request: NextRequest) {
  const customer = await requireCustomer(request)
  if (!customer) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 })
  }

  const ip = clientIp(request)
  if (!rateLimit(`customer-chat:${customer.phone}:${ip}`, 30, 60 * 1000)) {
    return NextResponse.json(
      { error: '送信が多すぎます。少し待ってから再度お試しください' },
      { status: 429 },
    )
  }

  try {
    const body = await request.json()
    const content = typeof body.content === 'string' ? body.content : ''
    const sessionId = customerSessionId(customer.phone)

    await ensureCustomerSession({
      phone: customer.phone,
      customerName: customer.name,
    })

    const message = await addMessage({
      sessionId,
      content,
      sender: 'user',
    })

    void notifyStaffNewChatMessage({
      message: message.content,
      sessionId,
      phone: customer.phone,
      customerName: customer.name,
    }).catch((err) => console.error('[customer/chat notify]', err))

    return NextResponse.json({ success: true, message })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'failed'
    if (msg === 'empty_message') {
      return NextResponse.json({ error: 'メッセージを入力してください' }, { status: 400 })
    }
    if (msg === 'message_too_long') {
      return NextResponse.json({ error: 'メッセージが長すぎます' }, { status: 400 })
    }
    console.error('[customer/chat]', error)
    return NextResponse.json({ error: '送信に失敗しました' }, { status: 500 })
  }
}
