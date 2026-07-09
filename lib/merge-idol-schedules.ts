/** CRM `/idol/casts` レスポンスからキャスト配列を取り出す */
export function parseCastsFromResponse(json: unknown): Record<string, unknown>[] {
  if (Array.isArray(json)) return json
  const obj = json as Record<string, unknown>
  const casts = obj.casts ?? obj.data
  return Array.isArray(casts) ? casts : []
}

/** CRM `/idol/schedules` レスポンスから指定日の出勤キャストを取り出す */
export function getScheduledCastsForDate(
  schedulesJson: { schedules?: Array<{ date?: string; casts?: Record<string, unknown>[] }> },
  date: string,
): Record<string, unknown>[] {
  const day =
    schedulesJson.schedules?.find((s) => s.date === date) ?? schedulesJson.schedules?.[0]
  return day?.casts ?? []
}

/**
 * アイドル学園に在籍するが店舗スケジュール未登録のキャストへ、
 * 人妻の蜜（西船橋）の出勤を同じ時間帯で補完する。
 */
export function mergeHitodumaSchedulesForIdolCasts(
  idolDayCasts: Record<string, unknown>[],
  hitodumaDayCasts: Record<string, unknown>[],
  idolCastIds: Set<number>,
): Record<string, unknown>[] {
  const seen = new Set<number>()
  const merged: Record<string, unknown>[] = [...idolDayCasts]

  for (const c of idolDayCasts) {
    const id = Number(c.cast_id ?? c.id)
    if (Number.isFinite(id)) seen.add(id)
  }

  for (const c of hitodumaDayCasts) {
    const castId = Number(c.cast_id ?? c.id)
    if (!Number.isFinite(castId) || !idolCastIds.has(castId) || seen.has(castId)) continue
    seen.add(castId)
    merged.push(c)
  }

  return merged
}
