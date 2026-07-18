import { NextRequest, NextResponse } from 'next/server'
import { CUSTOMER_SESSION_COOKIE, publicCustomer } from '@/lib/customer-auth'
import { getCustomerBySession } from '@/lib/customer-store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value
  const customer = await getCustomerBySession(token)
  if (!customer) {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
  return NextResponse.json({
    authenticated: true,
    customer: publicCustomer(customer),
  })
}
