'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useVisibleInterval } from '@/lib/use-visible-interval'

type ChatSession = {
  session_id: string
  created_at: string
  updated_at: string
  last_message: string
  last_sender: 'user' | 'staff'
  unread_for_staff: number
  kind: 'anonymous' | 'identified'
  phone?: string
  customer_name?: string
  notes?: string
  has_pin?: boolean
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
  const [selected, setSelected] = useState<ChatSession | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [query, setQuery] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editName, setEditName] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newName, setNewName] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  const selectedLabel = useMemo(() => {
    if (!selected) return ''
    if (selected.kind === 'identified') {
      return `${selected.customer_name || 'お客様'} / ${selected.phone || selected.session_id}`
    }
    return `匿名 / ${selected.session_id.slice(0, 10)}…`
  }, [selected])

  const loadSessions = async () => {
    try {
      const url = query.trim()
        ? `/api/chat/admin?q=${encodeURIComponent(query.trim())}`
        : '/api/chat/admin'
      const res = await fetch(url, {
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
      if (data.session) {
        setSelected(data.session)
        setEditPhone(data.session.phone || '')
        setEditName(data.session.customer_name || '')
        setEditNotes(data.session.notes || '')
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    void loadSessions()
  }, [query])

  useVisibleInterval(() => {
    void loadSessions()
  }, 12_000, true)

  useEffect(() => {
    if (!selectedId) return
    void loadMessages(selectedId)
  }, [selectedId])

  useVisibleInterval(() => {
    if (selectedId) void loadMessages(selectedId)
  }, 8_000, Boolean(selectedId))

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

  const saveCustomer = async () => {
    if (!selectedId) return
    const res = await fetch('/api/chat/admin', {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: selectedId,
        phone: editPhone,
        customerName: editName,
        notes: editNotes,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      alert(data.error || '更新失敗')
      return
    }
    setSelectedId(data.sessionId)
    setSelected(data.session)
    await loadSessions()
  }

  const openCustomer = async () => {
    const res = await fetch('/api/chat/admin', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'open_customer',
        phone: newPhone,
        customerName: newName,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      alert(data.error || '作成失敗')
      return
    }
    setNewPhone('')
    setNewName('')
    setSelectedId(data.sessionId)
    await loadSessions()
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-bold text-lg">顧客チャット管理</h1>
          <p className="text-xs text-slate-400">
            匿名と顧客は別スレッド（統合なし）
          </p>
        </div>
        <div className="flex gap-3 text-xs shrink-0">
          <Link href="/admin/members" className="text-pink-400 hover:text-pink-300">
            会員ランク
          </Link>
          <Link href="/admin" className="text-slate-400 hover:text-slate-200">
            管理トップ
          </Link>
        </div>
      </header>

      {error && (
        <p className="bg-red-900/40 text-red-200 text-sm px-4 py-2 border-b border-red-800">
          {error}
        </p>
      )}

      <div className="grid md:grid-cols-[340px_1fr] h-[calc(100dvh-57px)]">
        <aside className="border-r border-slate-800 overflow-y-auto flex flex-col">
          <div className="p-3 border-b border-slate-800 space-y-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="電話・名前で検索"
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="電話番号"
                className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-2 text-xs"
              />
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="名前"
                className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => void openCustomer()}
                className="bg-pink-600 hover:bg-pink-500 px-3 rounded-lg text-xs font-bold"
              >
                開始
              </button>
            </div>
          </div>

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
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      s.kind === 'identified'
                        ? 'bg-blue-600/30 text-blue-200'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {s.kind === 'identified' ? '顧客' : '匿名'}
                  </span>
                  {s.unread_for_staff > 0 && (
                    <span className="text-[10px] bg-pink-600 px-2 py-0.5 rounded-full">
                      {s.unread_for_staff}
                    </span>
                  )}
                </div>
                <p className="text-sm mt-1 font-semibold truncate">
                  {s.kind === 'identified'
                    ? `${s.customer_name || 'お客様'} / ${s.phone}`
                    : `匿名 ${s.session_id.slice(0, 10)}…`}
                </p>
                <p className="text-xs mt-1 truncate text-slate-400">{s.last_message || '（未送信）'}</p>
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
              左から会話を選択、または電話番号で開始
            </div>
          ) : (
            <>
              <div className="border-b border-slate-800 p-3 space-y-2">
                <p className="text-sm font-bold">{selectedLabel}</p>
                <p className="text-[10px] text-amber-300/90">
                  {selected?.kind === 'anonymous'
                    ? '匿名スレッドの電話・名前は社内メモのみ。顧客チャットへ統合されません。'
                    : '顧客スレッドの電話番号は固定です（誤マージ防止）。'}
                </p>
                <div className="grid md:grid-cols-3 gap-2">
                  <input
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder={selected?.kind === 'anonymous' ? '電話メモ（統合なし）' : '電話番号（固定）'}
                    disabled={selected?.kind === 'identified'}
                    className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs disabled:opacity-50"
                  />
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="顧客名"
                    className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void saveCustomer()}
                    className="rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold"
                  >
                    メモを保存
                  </button>
                </div>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="社内メモ（顧客には見えません／スレッド統合なし）"
                  rows={2}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs"
                />
              </div>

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
