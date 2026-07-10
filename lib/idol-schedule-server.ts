import {
  CRM_API_BASE,
  HITODUMA_NISHI_STORE_ID,
  IDOL_STORE_ID,
} from '@/lib/crm-api'
import {
  getScheduledCastsForDate,
  mergeHitodumaSchedulesForIdolCasts,
  parseCastsFromResponse,
} from '@/lib/merge-idol-schedules'

const ACTIVE_STATUSES = ['出勤', '即案内可能', '待機中', '接客中'] as const

export type IdolScheduleCast = Record<string, unknown> & {
  cast_id?: number
  id?: number
  age?: number
  status?: string
}

export type IdolCastIndex = {
  castIds: number[]
  ageByCastId: Record<number, number>
}

async function fetchCrmJson(path: string, revalidate: number) {
  const res = await fetch(`${CRM_API_BASE}${path}`, {
    next: { revalidate },
  })
  if (!res.ok) {
    throw new Error(`CRM fetch failed: ${path} (${res.status})`)
  }
  return res.json()
}

/** 在籍一覧は変更頻度が低いのでサーバー側で長めにキャッシュ */
export async function fetchIdolCastIndex(): Promise<IdolCastIndex> {
  const json = await fetchCrmJson(`/idol/casts?store_id=${IDOL_STORE_ID}`, 300)
  const casts = parseCastsFromResponse(json)
  const castIds: number[] = []
  const ageByCastId: Record<number, number> = {}

  for (const c of casts) {
    const id = Number(c.id)
    const age = Number(c.age)
    if (Number.isFinite(id)) {
      castIds.push(id)
      if (Number.isFinite(age)) ageByCastId[id] = age
    }
  }

  return { castIds, ageByCastId }
}

function enrichCasts(
  casts: Record<string, unknown>[],
  ageByCastId: Record<number, number>,
): IdolScheduleCast[] {
  return casts.map((c) => {
    const castId = Number(c.cast_id ?? c.id)
    const resolvedAge = c.age ?? ageByCastId[castId]
    return {
      ...c,
      age: typeof resolvedAge === 'number' ? resolvedAge : undefined,
    }
  })
}

/** 指定日の出勤（アイドル学園 + 人妻の蜜補完）をサーバーで取得 */
export async function fetchMergedIdolSchedulesForDate(
  date: string,
  options?: { includeAllStatuses?: boolean },
): Promise<IdolScheduleCast[]> {
  const [idolSchedulesJson, hitodumaSchedulesJson, castIndex] = await Promise.all([
    fetchCrmJson(`/idol/schedules?store_id=${IDOL_STORE_ID}&date=${date}`, 30),
    fetchCrmJson(`/idol/schedules?store_id=${HITODUMA_NISHI_STORE_ID}&date=${date}`, 30),
    fetchIdolCastIndex(),
  ])

  const idolCastIds = new Set(castIndex.castIds)
  const idolDayCasts = getScheduledCastsForDate(idolSchedulesJson, date)
  const hitodumaDayCasts = getScheduledCastsForDate(hitodumaSchedulesJson, date)
  const merged = mergeHitodumaSchedulesForIdolCasts(
    idolDayCasts,
    hitodumaDayCasts,
    idolCastIds,
  )

  const filtered = options?.includeAllStatuses
    ? merged
    : merged.filter((c) =>
        ACTIVE_STATUSES.includes(String(c.status) as (typeof ACTIVE_STATUSES)[number]),
      )

  return enrichCasts(filtered, castIndex.ageByCastId)
}
