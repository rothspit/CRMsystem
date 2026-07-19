import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Disabled: anonymous ↔ customer merge is intentionally unsupported.
 * Customer chat requires /customer login. Anonymous chat stays isolated forever.
 */
export async function POST() {
  return NextResponse.json(
    {
      error: 'チャットの統合は行いません。顧客チャットはログイン後の専用ページをご利用ください',
      loginUrl: '/customer/login',
    },
    { status: 410 },
  )
}
