'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useVisibleInterval } from '@/lib/use-visible-interval'

type ChatMessage = {
  id?: string
  session_id: string
  content: string
  sender: 'user' | 'staff'
  created_at: string
}

type GateMode = 'choose' | 'chat'

const SESSION_KEY = 'chat_session_id'

function createAnonymousSessionId(): string {
  return `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

export default function ChatPage() {
  const [mode, setMode] = useState<GateMode>('choose')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const storedId = localStorage.getItem(SESSION_KEY)
    // Only resume anonymous (non c_) sessions on the public chat page
    if (storedId && /^[a-zA-Z0-9_-]{8,80}$/.test(storedId) && !storedId.startsWith('c_')) {
      setSessionId(storedId)
      setMode('chat')
    }
  }, [])

  const fetchMessages = useCallback(async () => {
    if (!sessionId) return
    try {
      const res = await fetch(`/api/chat/messages?sessionId=${encodeURIComponent(sessionId)}`, {
        cache: 'no-store',
      })
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data.messages)) setMessages(data.messages)
    } catch {
      // ignore transient errors
    }
  }, [sessionId])

  useEffect(() => {
    if (mode === 'chat' && sessionId) void fetchMessages()
  }, [mode, sessionId, fetchMessages])

  useVisibleInterval(fetchMessages, 10_000, mode === 'chat' && Boolean(sessionId))

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const enterAnonymous = () => {
    const id = createAnonymousSessionId()
    localStorage.setItem(SESSION_KEY, id)
    setSessionId(id)
    setMode('chat')
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || !sessionId || sending) return

    const content = inputText.trim()
    const optimistic: ChatMessage = {
      session_id: sessionId,
      content,
      sender: 'user',
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, optimistic])
    setInputText('')
    setSending(true)

    try {
      const res = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, content }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        alert(data.error || '送信に失敗しました')
        setMessages((prev) => prev.filter((m) => m !== optimistic))
        setInputText(content)
      }
    } catch {
      alert('送信に失敗しました')
      setMessages((prev) => prev.filter((m) => m !== optimistic))
      setInputText(content)
    } finally {
      setSending(false)
    }
  }

  if (mode === 'choose') {
    return (
      <div className="min-h-[100dvh] bg-slate-100 flex flex-col">
        <div className="bg-slate-900 text-white p-3 flex items-center gap-2">
          <Link href="/funabashi" className="text-xl" aria-label="戻る">
            ⬅
          </Link>
          <span className="font-bold text-sm">チャット受付</span>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md space-y-4">
            <div className="bg-white rounded-2xl shadow p-5 space-y-2">
              <h1 className="text-lg font-black text-slate-800">ご利用方法を選んでください</h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                匿名チャットと顧客チャットは完全に別物です（履歴の統合はしません）。継続やり取りはログインをご利用ください。
              </p>
            </div>
            <Link
              href="/customer/login"
              className="block w-full py-4 rounded-2xl font-bold text-white text-center bg-gradient-to-r from-pink-500 to-rose-500 shadow-lg active:scale-[0.98]"
            >
              ログインしてチャット
            </Link>
            <Link
              href="/customer/register"
              className="block w-full py-4 rounded-2xl font-bold text-pink-700 text-center bg-white border border-pink-200 shadow active:scale-[0.98]"
            >
              新規登録してはじめる
            </Link>
            <button
              type="button"
              onClick={enterAnonymous}
              className="w-full py-4 rounded-2xl font-bold text-slate-700 bg-white border border-slate-200 shadow active:scale-[0.98]"
            >
              匿名で相談する
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-100">
      <div className="bg-slate-900 text-white p-3 flex justify-between items-center shadow-md z-10">
        <div className="font-bold flex items-center gap-2 min-w-0">
          <Link href="/funabashi" className="text-xl shrink-0" aria-label="戻る">
            ⬅
          </Link>
          <div className="min-w-0">
            <p className="text-sm md:text-base truncate">匿名チャット</p>
            <p className="text-[10px] text-slate-300 truncate">履歴を残す場合はログイン推奨</p>
          </div>
        </div>
        <Link
          href="/customer/login"
          className="bg-pink-600 text-[10px] px-3 py-2 rounded-full font-bold shrink-0"
        >
          ログイン
        </Link>
      </div>

      <div className="bg-yellow-50 p-2 text-[10px] text-center text-slate-600 border-b border-yellow-100">
        ※匿名チャットです。ログイン後の顧客チャットとは混ざりません。端末を変えると履歴は消えます。
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
        <div className="flex justify-start">
          <div className="bg-white text-slate-800 p-3 rounded-2xl rounded-tl-none shadow max-w-[85%] text-sm">
            いらっしゃいませ！
            <br />
            「今から入れますか？」など、お気軽にお問い合わせください。
          </div>
        </div>

        {messages.map((msg, index) => (
          <div
            key={msg.id || `${msg.created_at}-${index}`}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`p-3 rounded-2xl shadow max-w-[85%] text-sm whitespace-pre-wrap leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-green-500 text-white rounded-tr-none'
                  : 'bg-white text-slate-800 rounded-tl-none'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="bg-slate-200 p-3 border-t border-slate-300 flex gap-2 fixed bottom-0 w-full"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="メッセージを入力..."
          disabled={sending}
          className="flex-1 bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-full px-4 py-3 shadow-inner focus:outline-none focus:border-green-500 text-base font-bold"
        />
        <button
          type="submit"
          disabled={sending || !inputText.trim()}
          className="bg-green-600 text-white font-bold px-5 py-2 rounded-full shadow-lg hover:bg-green-500 active:scale-95 transition-transform disabled:opacity-50"
        >
          送信
        </button>
      </form>
    </div>
  )
}
