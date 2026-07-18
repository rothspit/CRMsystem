export type RankId =
  | 'member'
  | 'regular'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'vip'

export type RankDefinition = {
  id: RankId
  label: string
  minScore: number
  badgeClass: string
  description: string
}

export type CastInteraction = {
  cast_id?: string
  cast_name: string
  count: number
  last_at?: string
}

export type CustomerStats = {
  visits: number
  cast_interactions: Record<string, CastInteraction>
  manual_bonus: number
  last_visit_at?: string
}

export type RankBreakdown = {
  visits: number
  chat_messages: number
  cast_sessions: number
  unique_casts: number
  manual_bonus: number
  score: number
}

export const RANK_DEFINITIONS: RankDefinition[] = [
  {
    id: 'member',
    label: '一般会員',
    minScore: 0,
    badgeClass: 'bg-slate-500 text-white',
    description: '会員登録済み',
  },
  {
    id: 'regular',
    label: 'レギュラー',
    minScore: 20,
    badgeClass: 'bg-emerald-500 text-white',
    description: 'ご利用・チャットが定着',
  },
  {
    id: 'silver',
    label: 'シルバー',
    minScore: 50,
    badgeClass: 'bg-slate-300 text-slate-800',
    description: '継続利用のお客様',
  },
  {
    id: 'gold',
    label: 'ゴールド',
    minScore: 100,
    badgeClass: 'bg-amber-400 text-amber-950',
    description: '常連のお客様',
  },
  {
    id: 'platinum',
    label: 'プラチナ',
    minScore: 200,
    badgeClass: 'bg-violet-500 text-white',
    description: '特にご愛顧いただいているお客様',
  },
  {
    id: 'vip',
    label: 'VIP',
    minScore: 400,
    badgeClass: 'bg-gradient-to-r from-pink-500 to-rose-500 text-white',
    description: '最上位ランク',
  },
]

/** Score weights — tunable without changing stored raw counts */
export const SCORE_WEIGHTS = {
  visit: 15,
  chatMessage: 2,
  castSession: 10,
  uniqueCast: 5,
} as const

export function emptyStats(): CustomerStats {
  return {
    visits: 0,
    cast_interactions: {},
    manual_bonus: 0,
  }
}

export function normalizeStats(raw?: Partial<CustomerStats> | null): CustomerStats {
  const base = emptyStats()
  if (!raw || typeof raw !== 'object') return base
  const casts: Record<string, CastInteraction> = {}
  if (raw.cast_interactions && typeof raw.cast_interactions === 'object') {
    for (const [key, value] of Object.entries(raw.cast_interactions)) {
      if (!value || typeof value !== 'object') continue
      const castName = String(value.cast_name || key).trim()
      if (!castName) continue
      casts[key] = {
        cast_id: value.cast_id ? String(value.cast_id) : undefined,
        cast_name: castName,
        count: Math.max(0, Number(value.count) || 0),
        last_at: value.last_at,
      }
    }
  }
  return {
    visits: Math.max(0, Number(raw.visits) || 0),
    cast_interactions: casts,
    manual_bonus: Math.max(0, Number(raw.manual_bonus) || 0),
    last_visit_at: raw.last_visit_at,
  }
}

export function summarizeCastStats(stats: CustomerStats): {
  cast_sessions: number
  unique_casts: number
} {
  const values = Object.values(stats.cast_interactions)
  return {
    cast_sessions: values.reduce((sum, c) => sum + (c.count || 0), 0),
    unique_casts: values.filter((c) => (c.count || 0) > 0).length,
  }
}

export function computeRankBreakdown(input: {
  stats: CustomerStats
  chatMessages: number
}): RankBreakdown {
  const stats = normalizeStats(input.stats)
  const chatMessages = Math.max(0, input.chatMessages || 0)
  const { cast_sessions, unique_casts } = summarizeCastStats(stats)
  const score =
    stats.visits * SCORE_WEIGHTS.visit +
    chatMessages * SCORE_WEIGHTS.chatMessage +
    cast_sessions * SCORE_WEIGHTS.castSession +
    unique_casts * SCORE_WEIGHTS.uniqueCast +
    stats.manual_bonus

  return {
    visits: stats.visits,
    chat_messages: chatMessages,
    cast_sessions,
    unique_casts,
    manual_bonus: stats.manual_bonus,
    score,
  }
}

export function resolveRank(score: number): RankDefinition {
  let current = RANK_DEFINITIONS[0]
  for (const rank of RANK_DEFINITIONS) {
    if (score >= rank.minScore) current = rank
  }
  return current
}

export function nextRank(score: number): RankDefinition | null {
  const current = resolveRank(score)
  const idx = RANK_DEFINITIONS.findIndex((r) => r.id === current.id)
  return RANK_DEFINITIONS[idx + 1] || null
}

export function castInteractionKey(input: { castId?: string; castName: string }): string {
  if (input.castId && /^\d+$/.test(input.castId)) return `id:${input.castId}`
  return `name:${input.castName.trim().toLowerCase()}`
}
