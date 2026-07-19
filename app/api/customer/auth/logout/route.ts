import { NextRequest, NextResponse } from 'next/server'
import { CUSTOMER_SESSION_COOKIE } from '@/lib/customer-auth'
import { logoutSession } from '@/lib/customer-store'
import { clearCustomerSessionCookie } from '@/lib/customer-session-cookie'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value
  await logoutSession(token)
  const res = NextResponse.json({ success: true })
  clearCustomerSessionCookie(res)
  return res
}
