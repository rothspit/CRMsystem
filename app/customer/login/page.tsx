'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function CustomerLoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/customer/auth/me', { credentials: 'same-origin' })
      .then((res) => {
        if (res.ok) router.replace('/customer')
      })
      .catch(() => undefined)
  }, [router])

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/customer/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'ログインに失敗しました')
        return
      }
      router.replace('/customer')
    } catch {
      setError('通信エラーです')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[100dvh] bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col">
      <header className="px-4 py-3 flex items-center gap-2 border-b border-white/10">
        <Link href="/funabashi" className="text-xl" aria-label="戻る">
          ⬅
        </Link>
        <h1 className="font-bold text-sm">顧客ログイン</h1>
      </header>

      <div className="flex-1 flex items-center justify-center p-6">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-md rounded-2xl bg-white text-slate-900 shadow-xl p-6 space-y-4"
        >
          <div>
            <h2 className="text-xl font-black">おかえりなさい</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              電話番号とパスワードでログインすると、スタッフとのチャットが利用できます。
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">電話番号</label>
            <input
              type="tel"
              required
              autoComplete="username"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09012345678"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl tracking-wider"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">パスワード</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8文字以上"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-white bg-pink-600 hover:bg-pink-500 disabled:opacity-50"
          >
            {loading ? '確認中...' : 'ログイン'}
          </button>

          <p className="text-xs text-center text-slate-500">
            はじめての方は{' '}
            <Link href="/customer/register" className="text-pink-600 font-bold underline">
              新規登録
            </Link>
          </p>
          <p className="text-[10px] text-center text-slate-400">
            匿名の簡易チャットは{' '}
            <Link href="/chat" className="underline">
              こちら
            </Link>
          </p>
        </form>
      </div>
    </main>
  )
}
