'use client'

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useVisibleInterval } from '@/lib/use-visible-interval'

type Customer = {
  phone: string
  name: string
}

type ChatMessage = {
  id?: string
  content: string
  sender: 'user' | 'staff'
  created_at: string
}

type RankInfo = {
  rank: { id: string; label: string; badgeClass: string; description: string }
  next_rank: { label: string; minScore: number } | null
  breakdown: {
    visits: number
    chat_messages: number
    cast_sessions: number
    unique_casts: number
    score: number
  }
  progress_to_next: number
  points_to_next: number | null
  casts: { cast_name: string; count: number }[]
}

type BookingRow = {
  order_id: number
  order_number: string
  cast_name: string
  course_name: string
  course_minutes: number
  start_time: string
  status: string
  status_label: string
  created_at: string
}

function statusTone(status: string): string {
  const s = status.toLowerCase()
  if (s === 'confirmed' || s === 'approved') return 'bg-emerald-100 text-emerald-800'
  if (s === 'pending' || s === 'waiting') return 'bg-amber-100 text-amber-800'
  if (s === 'rejected' || s === 'declined') return 'bg-rose-100 text-rose-800'
  if (s === 'cancelled' || s === 'canceled') return 'bg-slate-200 text-slate-600'
  if (s === 'completed' || s === 'done') return 'bg-blue-100 text-blue-800'
  return 'bg-slate-100 text-slate-700'
}

export default function CustomerPortalPage() {
  const router = useRouter()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [rank, setRank] = useState<RankInfo | null>(null)
  const [bookings, setBookings] = useState<BookingRow[]>([])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const etagRef = useRef<string | null>(null)

  const loadRank = useCallback(async () => {
    const res = await fetch('/api/customer/rank', {
      cache: 'no-store',
      credentials: 'same-origin',
    })
    if (!res.ok) return
    setRank(await res.json())
  }, [])

  const loadBookings = useCallback(async () => {
    const res = await fetch('/api/customer/bookings', {
      cache: 'no-store',
      credentials: 'same-origin',
    })
    if (!res.ok) return
    const data = await res.json()
    setBookings(data.bookings || [])
  }, [])

  const loadChat = useCallback(async () => {
    const headers: HeadersInit = {}
    if (etagRef.current) headers['If-None-Match'] = etagRef.current

    const res = await fetch('/api/customer/chat', {
      cache: 'no-store',
      credentials: 'same-origin',
      headers,
    })
    if (res.status === 401) {
      router.replace('/customer/login')
      return false
    }
    if (res.status === 304) return true
    if (!res.ok) return true

    const nextEtag = res.headers.get('ETag')
    if (nextEtag) etagRef.current = nextEtag

    const data = await res.json()
    setMessages(data.messages || [])
    if (data.customer) setCustomer(data.customer)
    return true
  }, [router])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const me = await fetch('/api/customer/auth/me', { credentials: 'same-origin' })
      if (!me.ok) {
        router.replace('/customer/login')
        return
      }
      const data = await me.json()
      if (cancelled) return
      setCustomer(data.customer)
      await Promise.all([loadChat(), loadRank(), loadBookings()])
      if (!cancelled) setLoading(false)
    })().catch(() => {
      router.replace('/customer/login')
    })
    return () => {
      cancelled = true
    }
  }, [router, loadChat, loadRank, loadBookings])

  // Chat: 10s while tab visible (was 3–5s)
  useVisibleInterval(() => {
    void loadChat()
  }, 10_000, Boolean(customer))

  // Bookings: 20s while visible
  useVisibleInterval(() => {
    void loadBookings()
  }, 20_000, Boolean(customer))

  // Rank: 60s while visible
  useVisibleInterval(() => {
    void loadRank()
  }, 60_000, Boolean(customer))

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const logout = async () => {
    await fetch('/api/customer/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    })
    router.replace('/customer/login')
  }

  const onSend = async (e: FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || sending) return
    const content = inputText.trim()
    const optimistic: ChatMessage = {
      content,
      sender: 'user',
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, optimistic])
    setInputText('')
    setSending(true)
    try {
      const res = await fetch('/api/customer/chat', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (res.status === 401) {
        router.replace('/customer/login')
        return
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        alert(data.error || '送信に失敗しました')
        setMessages((prev) => prev.filter((m) => m !== optimistic))
        setInputText(content)
      } else {
        etagRef.current = null
        await Promise.all([loadChat(), loadRank()])
      }
    } catch {
      alert('送信に失敗しました')
      setMessages((prev) => prev.filter((m) => m !== optimistic))
      setInputText(content)
    } finally {
      setSending(false)
    }
  }

  if (loading || !customer) {
    return (
      <main className="min-h-[100dvh] bg-slate-100 flex items-center justify-center text-slate-500 text-sm">
        読み込み中...
      </main>
    )
  }

  const title = customer.name ? `${customer.name} さん` : 'お客様'
  const activeBookings = bookings.filter((b) =>
    ['pending', 'waiting', 'confirmed', 'approved'].includes(b.status.toLowerCase()),
  )
  const recentBookings = bookings.slice(0, 5)

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-100">
      <header className="bg-slate-900 text-white px-3 py-3 flex items-center justify-between gap-2 shadow z-10">
        <div className="min-w-0">
          <p className="text-sm font-bold truncate">顧客ページ</p>
          <p className="text-[10px] text-slate-300 truncate">
            {title} / {customer.phone}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/student-council"
            className="text-[10px] bg-pink-600 px-3 py-2 rounded-full font-bold"
          >
            予約する
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="text-[10px] bg-slate-700 px-3 py-2 rounded-full font-bold"
          >
            ログアウト
          </button>
        </div>
      </header>

      {rank && (
        <div className="bg-white border-b border-slate-200 px-3 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${rank.rank.badgeClass}`}>
                  {rank.rank.label}
                </span>
                <span className="text-xs text-slate-500">{rank.breakdown.score} pt</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">{rank.rank.description}</p>
            </div>
            <div className="text-[10px] text-right text-slate-500 shrink-0">
              <p>来店 {rank.breakdown.visits}</p>
              <p>チャット {rank.breakdown.chat_messages}</p>
              <p>女の子対応 {rank.breakdown.cast_sessions}</p>
            </div>
          </div>
          {rank.next_rank && (
            <div className="mt-2">
              <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                <span>次のランク: {rank.next_rank.label}</span>
                <span>あと {rank.points_to_next} pt</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-400 to-rose-400 transition-all"
                  style={{ width: `${Math.round(rank.progress_to_next * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      <section className="bg-white border-b border-slate-200 px-3 py-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-black text-slate-800">ご予約状況</h2>
          <span className="text-[10px] text-slate-400">
            {activeBookings.length > 0 ? `進行中 ${activeBookings.length}件` : '進行中なし'}
          </span>
        </div>
        {recentBookings.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-3 text-[11px] text-slate-500">
            まだ表示できる予約がありません。サイトから予約すると、ここに状況が出ます。
            <Link href="/student-council" className="block mt-2 text-pink-600 font-bold underline">
              学級委員長から予約する
            </Link>
          </div>
        ) : (
          <ul className="space-y-2">
            {recentBookings.map((b) => (
              <li
                key={b.order_id}
                className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{b.cast_name}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {b.course_name} / {b.start_time}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      予約番号 {b.order_number || b.order_id}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full shrink-0 ${statusTone(b.status)}`}>
                    {b.status_label}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="bg-emerald-50 border-b border-emerald-100 px-3 py-2 text-[10px] text-emerald-800 text-center">
        下のチャットでスタッフとやり取りできます（タブを閉じている間は通信しません）
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
        <div className="flex justify-start">
          <div className="bg-white text-slate-800 p-3 rounded-2xl rounded-tl-none shadow max-w-[85%] text-sm">
            こんにちは、{title}。
            <br />
            予約の確認やご質問はこちらへどうぞ。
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
                  ? 'bg-pink-500 text-white rounded-tr-none'
                  : 'bg-white text-slate-800 rounded-tl-none'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={onSend}
        className="bg-white border-t border-slate-200 p-3 flex gap-2 fixed bottom-0 w-full"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="メッセージを入力..."
          disabled={sending}
          className="flex-1 bg-slate-50 text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-full px-4 py-3 focus:outline-none focus:border-pink-500 text-base"
        />
        <button
          type="submit"
          disabled={sending || !inputText.trim()}
          className="bg-pink-600 text-white font-bold px-5 py-2 rounded-full shadow disabled:opacity-50"
        >
          送信
        </button>
      </form>
    </div>
  )
}
