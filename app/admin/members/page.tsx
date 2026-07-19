'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'

type MemberRow = {
  customer: { phone: string; name: string; created_at: string }
  stats: {
    visits: number
    last_visit_at?: string
    unique_casts: number
    cast_sessions: number
  }
  rank: { id: string; label: string; badgeClass: string }
  breakdown: {
    visits: number
    chat_messages: number
    cast_sessions: number
    unique_casts: number
    score: number
  }
}

export default function AdminMembersPage() {
  const [members, setMembers] = useState<MemberRow[]>([])
  const [error, setError] = useState('')
  const [phone, setPhone] = useState('')
  const [castName, setCastName] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const load = async () => {
    try {
      const res = await fetch('/api/admin/members', {
        cache: 'no-store',
        credentials: 'same-origin',
      })
      if (!res.ok) {
        setError('会員一覧の取得に失敗しました')
        return
      }
      const data = await res.json()
      setMembers(data.members || [])
      setError('')
    } catch {
      setError('通信エラー')
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const postAction = async (action: string, extra: Record<string, unknown> = {}) => {
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/admin/members', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, phone, ...extra }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setMessage(data.error || '更新失敗')
        return
      }
      setMessage(
        `${data.customer?.name || data.customer?.phone} → ${data.rank?.label}（${data.breakdown?.score}pt）`,
      )
      setCastName('')
      await load()
    } finally {
      setBusy(false)
    }
  }

  const onVisit = async (e: FormEvent) => {
    e.preventDefault()
    await postAction('record_visit', castName.trim() ? { castName: castName.trim() } : {})
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-bold text-lg">会員ランク管理</h1>
          <p className="text-xs text-slate-400">
            来店・女の子対応を記録（チャット回数は自動集計）
          </p>
        </div>
        <div className="flex gap-3 text-xs">
          <Link href="/admin/chat" className="text-pink-400 hover:text-pink-300">
            チャット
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

      <section className="p-4 border-b border-slate-800">
        <form
          onSubmit={onVisit}
          className="max-w-3xl grid md:grid-cols-[1.2fr_1fr_auto_auto] gap-2 items-end"
        >
          <div>
            <label className="block text-[10px] text-slate-400 mb-1">電話番号（登録済み会員）</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09012345678"
              required
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] text-slate-400 mb-1">女の子（任意）</label>
            <input
              value={castName}
              onChange={(e) => setCastName(e.target.value)}
              placeholder="りな"
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="bg-pink-600 hover:bg-pink-500 disabled:opacity-40 px-4 py-2 rounded-lg text-sm font-bold"
          >
            来店を記録
          </button>
          <button
            type="button"
            disabled={busy || !castName.trim()}
            onClick={() => void postAction('record_cast', { castName: castName.trim() })}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-600 disabled:opacity-40 px-4 py-2 rounded-lg text-sm font-bold"
          >
            対応のみ+1
          </button>
        </form>
        {message && <p className="text-xs text-emerald-300 mt-2">{message}</p>}
        <p className="text-[10px] text-slate-500 mt-2">
          スコア目安: 来店×15 + チャット送信×2 + 女の子対応×10 + ユニーク女の子×5
        </p>
      </section>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-slate-400 text-xs">
            <tr>
              <th className="text-left px-4 py-3">会員</th>
              <th className="text-left px-3 py-3">ランク</th>
              <th className="text-right px-3 py-3">スコア</th>
              <th className="text-right px-3 py-3">来店</th>
              <th className="text-right px-3 py-3">チャット</th>
              <th className="text-right px-3 py-3">女の子対応</th>
              <th className="text-right px-4 py-3">人数</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  まだ会員がいません（顧客ページで登録されると表示されます）
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.customer.phone} className="border-t border-slate-800 hover:bg-slate-900/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{m.customer.name || '未設定'}</p>
                    <p className="text-xs text-slate-400">{m.customer.phone}</p>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${m.rank.badgeClass}`}>
                      {m.rank.label}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right font-mono">{m.breakdown.score}</td>
                  <td className="px-3 py-3 text-right">{m.breakdown.visits}</td>
                  <td className="px-3 py-3 text-right">{m.breakdown.chat_messages}</td>
                  <td className="px-3 py-3 text-right">{m.breakdown.cast_sessions}</td>
                  <td className="px-4 py-3 text-right">{m.breakdown.unique_casts}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  )
}
