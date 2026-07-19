import { NextRequest, NextResponse } from 'next/server'
import {
  getCustomerByPhone,
  listCustomers,
  recordCastInteractionOnly,
  recordCustomerVisit,
  updateCustomerStats,
} from '@/lib/customer-store'
import { buildCustomerRankView } from '@/lib/customer-rank'
import { publicCustomerSafe } from '@/lib/customer-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function isAuthorized(request: NextRequest): boolean {
  const header = request.headers.get('authorization')
  if (!header?.startsWith('Basic ')) return false
  try {
    const decoded = atob(header.slice(6))
    const sep = decoded.indexOf(':')
    if (sep < 0) return false
    const user = decoded.slice(0, sep)
    const pass = decoded.slice(sep + 1)
    const validUser = process.env.BASIC_AUTH_USER || 'admin'
    const validPass = process.env.BASIC_AUTH_PASS || 'password'
    return user === validUser && pass === validPass
  } catch {
    return false
  }
}

function unauthorized() {
  return new NextResponse('Auth Required.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Admin Area"' },
  })
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized()

  const phone = request.nextUrl.searchParams.get('phone')?.trim()
  if (phone) {
    const customer = await getCustomerByPhone(phone)
    if (!customer) {
      return NextResponse.json({ error: '会員が見つかりません' }, { status: 404 })
    }
    const rank = await buildCustomerRankView(customer)
    return NextResponse.json({
      customer: publicCustomerSafe(customer),
      stats: customer.stats,
      ...rank,
      casts: Object.values(customer.stats.cast_interactions).sort(
        (a, b) => b.count - a.count,
      ),
    })
  }

  const customers = await listCustomers()
  const members = await Promise.all(
    customers.map(async (customer) => {
      const rank = await buildCustomerRankView(customer)
      return {
        customer: publicCustomerSafe(customer),
        stats: {
          visits: customer.stats.visits,
          last_visit_at: customer.stats.last_visit_at,
          unique_casts: rank.breakdown.unique_casts,
          cast_sessions: rank.breakdown.cast_sessions,
        },
        rank: rank.rank,
        breakdown: rank.breakdown,
      }
    }),
  )

  members.sort((a, b) => b.breakdown.score - a.breakdown.score)
  return NextResponse.json({ members })
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized()

  try {
    const body = await request.json()
    const action = typeof body.action === 'string' ? body.action : ''
    const phone = typeof body.phone === 'string' ? body.phone : ''

    if (action === 'record_visit') {
      const customer = await recordCustomerVisit({
        phone,
        castName: typeof body.castName === 'string' ? body.castName : undefined,
        castId: typeof body.castId === 'string' ? body.castId : undefined,
        count: typeof body.count === 'number' ? body.count : 1,
      })
      const rank = await buildCustomerRankView(customer)
      return NextResponse.json({
        success: true,
        customer: publicCustomerSafe(customer),
        ...rank,
      })
    }

    if (action === 'record_cast') {
      const customer = await recordCastInteractionOnly({
        phone,
        castName: typeof body.castName === 'string' ? body.castName : '',
        castId: typeof body.castId === 'string' ? body.castId : undefined,
        count: typeof body.count === 'number' ? body.count : 1,
      })
      const rank = await buildCustomerRankView(customer)
      return NextResponse.json({
        success: true,
        customer: publicCustomerSafe(customer),
        ...rank,
      })
    }

    if (action === 'update_stats') {
      const customer = await updateCustomerStats({
        phone,
        visits: typeof body.visits === 'number' ? body.visits : undefined,
        manualBonus: typeof body.manualBonus === 'number' ? body.manualBonus : undefined,
        name: typeof body.name === 'string' ? body.name : undefined,
      })
      const rank = await buildCustomerRankView(customer)
      return NextResponse.json({
        success: true,
        customer: publicCustomerSafe(customer),
        ...rank,
      })
    }

    return NextResponse.json({ error: 'unknown action' }, { status: 400 })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'failed'
    if (msg === 'invalid_phone') {
      return NextResponse.json({ error: '電話番号を正しく入力してください' }, { status: 400 })
    }
    if (msg === 'not_found') {
      return NextResponse.json({ error: '会員が見つかりません（先に顧客登録が必要）' }, { status: 404 })
    }
    if (msg === 'cast_required') {
      return NextResponse.json({ error: '女の子の名前を入力してください' }, { status: 400 })
    }
    console.error('[admin/members]', error)
    return NextResponse.json({ error: '更新に失敗しました' }, { status: 500 })
  }
}
