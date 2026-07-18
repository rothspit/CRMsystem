'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

type ChatMessage = {
  id?: string
  session_id: string
  content: string
  sender: 'user' | 'staff'
  created_at: string
}

function ensureSessionId(): string {
  const key = 'chat_session_id'
  let stored = localStorage.getItem(key)
  if (!stored || !/^[a-zA-Z0-9_-]{8,80}$/.test(stored)) {
    stored = `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    localStorage.setItem(key, stored)
  }
  return stored
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = ensureSessionId()
    setSessionId(id)

    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/chat/messages?sessionId=${encodeURIComponent(id)}`, {
          cache: 'no-store',
        })
        if (!res.ok) return
        const data = await res.json()
        if (Array.isArray(data.messages)) {
          setMessages(data.messages)
        }
      } catch {
        // ignore transient errors
      }
    }

    fetchMessages()
    const timer = setInterval(fetchMessages, 3000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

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

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-100">
      <div className="bg-slate-900 text-white p-3 flex justify-between items-center shadow-md z-10">
        <div className="font-bold flex items-center gap-2">
          <Link href="/funabashi" className="text-xl" aria-label="戻る">
            ⬅
          </Link>
          <span className="text-sm md:text-base">チャット受付</span>
        </div>
        <a
          href="tel:05017459665"
          className="bg-pink-600 text-xs px-4 py-2 rounded-full font-bold shadow-lg hover:bg-pink-500"
        >
          電話する
        </a>
      </div>

      <div className="bg-yellow-50 p-2 text-[10px] text-center text-slate-600 border-b border-yellow-100">
        ※匿名で利用できます。お気軽にご質問ください。
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
        <div className="flex justify-start">
          <div className="bg-white text-slate-800 p-3 rounded-2xl rounded-tl-none shadow max-w-[85%] text-sm">
            いらっしゃいませ！
            <br />
            こちらは匿名チャットです。
            <br />
            「今から入れますか？」など、お気軽にお問い合わせください！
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
