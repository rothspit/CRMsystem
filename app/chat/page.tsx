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

type ChatProfile = {
  kind: 'anonymous' | 'identified'
  phone?: string
  customer_name?: string
  has_pin?: boolean
}

type GateMode = 'choose' | 'identify' | 'chat'

const SESSION_KEY = 'chat_session_id'
const PROFILE_KEY = 'chat_profile'

function createAnonymousSessionId(): string {
  return `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
}

function loadStoredProfile(): ChatProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as ChatProfile
  } catch {
    return null
  }
}

export default function ChatPage() {
  const [mode, setMode] = useState<GateMode>('choose')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [profile, setProfile] = useState<ChatProfile | null>(null)
  const [sending, setSending] = useState(false)
  const [identifying, setIdentifying] = useState(false)
  const [phone, setPhone] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [pin, setPin] = useState('')
  const [pinRequired, setPinRequired] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const storedId = localStorage.getItem(SESSION_KEY)
    const storedProfile = loadStoredProfile()
    if (storedId && /^[a-zA-Z0-9_-]{8,80}$/.test(storedId)) {
      setSessionId(storedId)
      setProfile(storedProfile)
      setMode('chat')
      if (storedProfile?.phone) setPhone(storedProfile.phone)
      if (storedProfile?.customer_name) setCustomerName(storedProfile.customer_name)
    }
  }, [])

  useEffect(() => {
    if (mode !== 'chat' || !sessionId) return

    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/chat/messages?sessionId=${encodeURIComponent(sessionId)}`, {
          cache: 'no-store',
        })
        if (!res.ok) return
        const data = await res.json()
        if (Array.isArray(data.messages)) setMessages(data.messages)
        if (data.session) {
          const nextProfile: ChatProfile = {
            kind: data.session.kind,
            phone: data.session.phone,
            customer_name: data.session.customer_name,
            has_pin: data.session.has_pin,
          }
          setProfile(nextProfile)
          localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile))
        }
      } catch {
        // ignore transient errors
      }
    }

    fetchMessages()
    const timer = setInterval(fetchMessages, 3000)
    return () => clearInterval(timer)
  }, [mode, sessionId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const enterAnonymous = () => {
    const id = createAnonymousSessionId()
    localStorage.setItem(SESSION_KEY, id)
    const nextProfile: ChatProfile = { kind: 'anonymous' }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile))
    setSessionId(id)
    setProfile(nextProfile)
    setMode('chat')
    setError('')
  }

  const identify = async () => {
    setIdentifying(true)
    setError('')
    try {
      const fromSessionId =
        sessionId && !sessionId.startsWith('c_') ? sessionId : localStorage.getItem(SESSION_KEY) || undefined

      const res = await fetch('/api/chat/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          customerName,
          pin: pin || undefined,
          fromSessionId: fromSessionId || undefined,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (data.code === 'pin_required') setPinRequired(true)
        setError(data.error || '確認に失敗しました')
        return
      }

      localStorage.setItem(SESSION_KEY, data.sessionId)
      const nextProfile: ChatProfile = {
        kind: 'identified',
        phone: data.session.phone,
        customer_name: data.session.customer_name,
        has_pin: data.session.has_pin,
      }
      localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile))
      setSessionId(data.sessionId)
      setProfile(nextProfile)
      setMode('chat')
      setPinRequired(false)
    } catch {
      setError('通信エラーです')
    } finally {
      setIdentifying(false)
    }
  }

  const switchAccount = () => {
    setMode('identify')
    setPinRequired(false)
    setError('')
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
                電話番号で始めると、次回以降も同じやり取りを続けられます（予約時と同じ番号推奨）。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode('identify')}
              className="w-full py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 shadow-lg active:scale-[0.98]"
            >
              電話番号で続ける
            </button>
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

  if (mode === 'identify') {
    return (
      <div className="min-h-[100dvh] bg-slate-100 flex flex-col">
        <div className="bg-slate-900 text-white p-3 flex items-center gap-2">
          <button type="button" onClick={() => setMode('choose')} className="text-xl" aria-label="戻る">
            ⬅
          </button>
          <span className="font-bold text-sm">顧客情報の入力</span>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void identify()
            }}
            className="w-full max-w-md bg-white rounded-2xl shadow p-5 space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">電話番号</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09012345678"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-lg tracking-wider"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">お名前（任意）</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="山田"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                暗証番号4桁（任意 / 再訪問時の保護）
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                placeholder={pinRequired ? '設定済みの暗証番号' : '未設定なら空欄でOK'}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl tracking-[0.4em] text-center"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={identifying || phone.replace(/[^0-9]/g, '').length < 10}
              className="w-full py-3 rounded-xl font-bold text-white bg-green-600 disabled:opacity-40"
            >
              {identifying ? '確認中...' : 'チャットを開始'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  const title =
    profile?.kind === 'identified'
      ? `${profile.customer_name || 'お客様'}（${profile.phone || ''}）`
      : '匿名チャット'

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-100">
      <div className="bg-slate-900 text-white p-3 flex justify-between items-center shadow-md z-10">
        <div className="font-bold flex items-center gap-2 min-w-0">
          <Link href="/funabashi" className="text-xl shrink-0" aria-label="戻る">
            ⬅
          </Link>
          <div className="min-w-0">
            <p className="text-sm md:text-base truncate">チャット受付</p>
            <p className="text-[10px] text-slate-300 truncate">{title}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {profile?.kind === 'anonymous' ? (
            <button
              type="button"
              onClick={switchAccount}
              className="bg-blue-600 text-[10px] px-3 py-2 rounded-full font-bold"
            >
              電話番号で紐付け
            </button>
          ) : (
            <button
              type="button"
              onClick={switchAccount}
              className="bg-slate-700 text-[10px] px-3 py-2 rounded-full font-bold"
            >
              切替
            </button>
          )}
          <a
            href="tel:05017459665"
            className="bg-pink-600 text-xs px-3 py-2 rounded-full font-bold shadow-lg hover:bg-pink-500"
          >
            電話
          </a>
        </div>
      </div>

      <div className="bg-yellow-50 p-2 text-[10px] text-center text-slate-600 border-b border-yellow-100">
        {profile?.kind === 'identified'
          ? '※電話番号に紐づく履歴を表示しています。別端末からも同じ番号で再開できます。'
          : '※匿名で利用中です。後から電話番号を紐付けると履歴を残せます。'}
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
