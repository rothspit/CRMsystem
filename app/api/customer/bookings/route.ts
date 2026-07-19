import { NextRequest, NextResponse } from 'next/server'
import { CUSTOMER_SESSION_COOKIE } from '@/lib/customer-auth'
import { getCustomerBySession } from '@/lib/customer-store'
import { bookingStatusLabel, listMemberBookings } from '@/lib/member-bookings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const token = request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value
  const customer = await getCustomerBySession(token)
  if (!customer) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 })
  }

  const bookings = await listMemberBookings(customer.phone)
  return NextResponse.json({
    bookings: bookings.map((b) => ({
      ...b,
      status_label: bookingStatusLabel(b.status),
    })),
  })
}
