import { NextRequest, NextResponse } from 'next/server'
import { fetchMergedIdolSchedulesForDate } from '@/lib/idol-schedule-server'

export const dynamic = 'force-dynamic'

/** 出勤情報（CRM 3本 → 1本 + サーバーキャッシュ） */
export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date')
  const includeAll = req.nextUrl.searchParams.get('all') === '1'
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ success: false, error: 'Invalid date' }, { status: 400 })
  }

  try {
    const casts = await fetchMergedIdolSchedulesForDate(date, {
      includeAllStatuses: includeAll,
    })
    return NextResponse.json(
      { success: true, date, casts },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      },
    )
  } catch (err) {
    console.error('[api/idol/schedules]', err)
    return NextResponse.json({ success: false, error: 'Failed to fetch schedules' }, { status: 502 })
  }
}
