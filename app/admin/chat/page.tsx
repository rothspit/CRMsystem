'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

type ChatSession = {
  session_id: string
  created_at: string
  updated_at: string
  last_message: string
  last_sender: 'user' | 'staff'
  unread_for_staff: number
}

type ChatMessage = {
  id: string
  session_id: string
  content: string
  sender: 'user' | 'staff'
  created_at: string
}

export default function AdminChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  const loadSessions = async () => {
    try {
      const res = await fetch('/api/chat/admin', {
        cache: 'no-store',
        credentials: 'same-origin',
      })
      if (!res.ok) {
        setError('セッション一覧の取得に失敗しました（Basic認証を確認）')
        return
      }
      const data = await res.json()
      setSessions(data.sessions || [])
      setError('')
    } catch {
      setError('通信エラー')
    }
  }

  const loadMessages = async (sessionId: string) => {
    try {
      const res = await fetch(
        `/api/chat/admin?sessionId=${encodeURIComponent(sessionId)}`,
        { cache: 'no-store', credentials: 'same-origin' },
      )
      if (!res.ok) return
      const data = await res.json()
      setMessages(data.messages || [])
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadSessions()
    const timer = setInterval(loadSessions, 5000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!selectedId) return
    loadMessages(selectedId)
    const timer = setInterval(() => loadMessages(selectedId), 3000)
    return () => clearInterval(timer)
  }, [selectedId])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedId || !inputText.trim() || sending) return
    const content = inputText.trim()
    setSending(true)
    try {
      const res = await fetch('/api/chat/admin', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: selectedId, content }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        alert(data.error || '送信失敗')
      } else {
        setInputText('')
        await loadMessages(selectedId)
        await loadSessions()
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="font-bold text-lg">顧客チャット管理</h1>
          <p className="text-xs text-slate-400">匿名チャット受付の返信画面</p>
        </div>
        <Link href="/admin" className="text-xs text-pink-400 hover:text-pink-300">
          管理トップへ
        </Link>
      </header>

      {error && (
        <p className="bg-red-900/40 text-red-200 text-sm px-4 py-2 border-b border-red-800">
          {error}
        </p>
      )}

      <div className="grid md:grid-cols-[320px_1fr] h-[calc(100dvh-57px)]">
        <aside className="border-r border-slate-800 overflow-y-auto">
          {sessions.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">まだチャットはありません</p>
          ) : (
            sessions.map((s) => (
              <button
                key={s.session_id}
                type="button"
                onClick={() => setSelectedId(s.session_id)}
                className={`w-full text-left px-4 py-3 border-b border-slate-800 hover:bg-slate-900 ${
                  selectedId === s.session_id ? 'bg-slate-900' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-400 truncate">
                    {s.session_id.slice(0, 12)}…
                  </span>
                  {s.unread_for_staff > 0 && (
                    <span className="text-[10px] bg-pink-600 px-2 py-0.5 rounded-full">
                      {s.unread_for_staff}
                    </span>
                  )}
                </div>
                <p className="text-sm mt-1 truncate">{s.last_message}</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  {new Date(s.updated_at).toLocaleString('ja-JP')}
                </p>
              </button>
            ))
          )}
        </aside>

        <section className="flex flex-col min-h-0">
          {!selectedId ? (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
              左から会話を選択してください
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'staff' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                        msg.sender === 'staff'
                          ? 'bg-pink-600 text-white rounded-tr-none'
                          : 'bg-slate-800 text-slate-100 rounded-tl-none'
                      }`}
                    >
                      {msg.content}
                      <p className="text-[10px] opacity-70 mt-1">
                        {new Date(msg.created_at).toLocaleString('ja-JP')}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <form
                onSubmit={handleSend}
                className="border-t border-slate-800 p-3 flex gap-2"
              >
                <input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="返信を入力..."
                  className="flex-1 rounded-full bg-slate-900 border border-slate-700 px-4 py-2 text-sm outline-none focus:border-pink-500"
                />
                <button
                  type="submit"
                  disabled={sending || !inputText.trim()}
                  className="bg-pink-600 hover:bg-pink-500 disabled:opacity-40 px-5 py-2 rounded-full text-sm font-bold"
                >
                  送信
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
