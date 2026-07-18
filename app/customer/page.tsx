'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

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

export default function CustomerPortalPage() {
  const router = useRouter()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  const loadChat = async () => {
    const res = await fetch('/api/customer/chat', {
      cache: 'no-store',
      credentials: 'same-origin',
    })
    if (res.status === 401) {
      router.replace('/customer/login')
      return false
    }
    if (!res.ok) return true
    const data = await res.json()
    setMessages(data.messages || [])
    if (data.customer) setCustomer(data.customer)
    return true
  }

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
      await loadChat()
      if (!cancelled) setLoading(false)
    })().catch(() => {
      router.replace('/customer/login')
    })
    return () => {
      cancelled = true
    }
  }, [router])

  useEffect(() => {
    if (!customer) return
    const timer = setInterval(() => {
      void loadChat()
    }, 3000)
    return () => clearInterval(timer)
  }, [customer])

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
        await loadChat()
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
            href="/funabashi"
            className="text-[10px] bg-slate-700 px-3 py-2 rounded-full font-bold"
          >
            サイトへ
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

      <div className="bg-emerald-50 border-b border-emerald-100 px-3 py-2 text-[10px] text-emerald-800 text-center">
        ログイン中の専用チャットです。この端末を共用する場合は利用後にログアウトしてください。
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
        <div className="flex justify-start">
          <div className="bg-white text-slate-800 p-3 rounded-2xl rounded-tl-none shadow max-w-[85%] text-sm">
            こんにちは、{title}。
            <br />
            ご予約やご質問など、こちらからスタッフとやり取りできます。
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
