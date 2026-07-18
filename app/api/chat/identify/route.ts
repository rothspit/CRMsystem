import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Public phone+PIN identify was removed for security.
 * Customer-bound chat requires /customer login (HttpOnly session).
 * Anonymous → customer history merge happens on /api/customer/auth/register.
 */
export async function POST() {
  return NextResponse.json(
    {
      error: '顧客チャットはログインが必要です',
      loginUrl: '/customer/login',
    },
    { status: 410 },
  )
}
