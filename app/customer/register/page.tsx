'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function CustomerRegisterPage() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== passwordConfirm) {
      setError('パスワード（確認）が一致しません')
      return
    }

    setLoading(true)
    try {
      const fromSessionId =
        typeof window !== 'undefined' ? localStorage.getItem('chat_session_id') || undefined : undefined
      const res = await fetch('/api/customer/auth/register', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          password,
          name,
          fromSessionId:
            fromSessionId && !fromSessionId.startsWith('c_') ? fromSessionId : undefined,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || '登録に失敗しました')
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
        <Link href="/customer/login" className="text-xl" aria-label="戻る">
          ⬅
        </Link>
        <h1 className="font-bold text-sm">新規顧客登録</h1>
      </header>

      <div className="flex-1 flex items-center justify-center p-6">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-md rounded-2xl bg-white text-slate-900 shadow-xl p-6 space-y-4"
        >
          <div>
            <h2 className="text-xl font-black">アカウント作成</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              電話番号は予約時と同じ番号推奨です。パスワードは第三者に知られないものを設定してください。
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">電話番号</label>
            <input
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09012345678"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl tracking-wider"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">お名前（任意）</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="山田"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">パスワード</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8文字以上"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">パスワード（確認）</label>
            <input
              type="password"
              required
              autoComplete="new-password"
              minLength={8}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              placeholder="もう一度入力"
              className="w-full px-4 py-3 border border-slate-200 rounded-xl"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-white bg-pink-600 hover:bg-pink-500 disabled:opacity-50"
          >
            {loading ? '登録中...' : '登録してチャットへ'}
          </button>

          <p className="text-xs text-center text-slate-500">
            すでにアカウントをお持ちの方は{' '}
            <Link href="/customer/login" className="text-pink-600 font-bold underline">
              ログイン
            </Link>
          </p>
        </form>
      </div>
    </main>
  )
}
