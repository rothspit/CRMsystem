import { NextRequest, NextResponse } from 'next/server'
import { CUSTOMER_SESSION_COOKIE, publicCustomer } from '@/lib/customer-auth'
import { getCustomerBySession } from '@/lib/customer-store'
import { buildCustomerRankView } from '@/lib/customer-rank'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value
  const customer = await getCustomerBySession(token)
  if (!customer) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 })
  }

  const rank = await buildCustomerRankView(customer)
  return NextResponse.json({
    customer: publicCustomer(customer),
    ...rank,
    casts: Object.values(customer.stats.cast_interactions).sort(
      (a, b) => b.count - a.count,
    ),
  })
}
