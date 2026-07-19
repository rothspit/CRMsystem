import { promises as fs } from 'fs'
import path from 'path'
import { fetchCrmBookingStatus } from '@/lib/crm-booking'
import { normalizePhone, isValidPhone } from '@/lib/customer-auth'

export type MemberBooking = {
  order_id: number
  order_number: string
  phone: string
  cast_name: string
  course_name: string
  course_minutes: number
  course_price?: number
  start_time: string
  business_date?: string
  status: string
  order_status?: string
  source: string
  created_at: string
  updated_at: string
}

type StoreFile = {
  bookings: MemberBooking[]
}

const DATA_DIR = path.join(process.cwd(), 'data')
const STORE_PATH = path.join(DATA_DIR, 'member-bookings.json')

const TERMINAL = new Set(['confirmed', 'rejected', 'cancelled', 'canceled', 'completed', 'done'])

function emptyStore(): StoreFile {
  return { bookings: [] }
}

async function ensureStore(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(STORE_PATH)
  } catch {
    await fs.writeFile(STORE_PATH, JSON.stringify(emptyStore(), null, 2), 'utf8')
  }
}

async function readStore(): Promise<StoreFile> {
  await ensureStore()
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8')
    const parsed = JSON.parse(raw) as StoreFile
    return {
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    }
  } catch {
    return emptyStore()
  }
}

async function writeStore(store: StoreFile): Promise<void> {
  await ensureStore()
  const tmp = `${STORE_PATH}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8')
  await fs.rename(tmp, STORE_PATH)
}

export function bookingStatusLabel(status: string): string {
  const s = (status || '').toLowerCase()
  if (s === 'pending' || s === 'waiting') return '確認中'
  if (s === 'confirmed' || s === 'approved') return '予約確定'
  if (s === 'rejected' || s === 'declined') return 'ご案内不可'
  if (s === 'cancelled' || s === 'canceled') return 'キャンセル'
  if (s === 'completed' || s === 'done') return 'ご利用済み'
  return status || '不明'
}

export async function recordMemberBooking(input: {
  orderId: number
  orderNumber: string
  phone: string
  castName: string
  courseName: string
  courseMinutes: number
  coursePrice?: number
  startTime: string
  status?: string
  source: string
}): Promise<MemberBooking> {
  const phone = normalizePhone(input.phone)
  if (!isValidPhone(phone)) throw new Error('invalid_phone')

  const store = await readStore()
  const now = new Date().toISOString()
  const existingIdx = store.bookings.findIndex((b) => b.order_id === input.orderId)
  const row: MemberBooking = {
    order_id: input.orderId,
    order_number: input.orderNumber,
    phone,
    cast_name: input.castName,
    course_name: input.courseName,
    course_minutes: input.courseMinutes,
    course_price: input.coursePrice,
    start_time: input.startTime,
    status: input.status || 'pending',
    source: input.source,
    created_at: existingIdx >= 0 ? store.bookings[existingIdx].created_at : now,
    updated_at: now,
  }

  if (existingIdx >= 0) store.bookings[existingIdx] = row
  else store.bookings.unshift(row)

  // Keep bounded
  if (store.bookings.length > 3000) {
    store.bookings = store.bookings.slice(0, 2500)
  }

  await writeStore(store)
  return row
}

async function refreshOne(booking: MemberBooking): Promise<MemberBooking> {
  if (TERMINAL.has((booking.status || '').toLowerCase())) {
    return booking
  }
  try {
    const live = await fetchCrmBookingStatus(booking.order_id, booking.phone)
    return {
      ...booking,
      status: live.status || booking.status,
      order_status: live.order_status,
      cast_name: live.cast_name || booking.cast_name,
      start_time: live.start_time || booking.start_time,
      business_date: live.business_date || booking.business_date,
      updated_at: new Date().toISOString(),
    }
  } catch {
    return booking
  }
}

export async function listMemberBookings(phoneRaw: string): Promise<MemberBooking[]> {
  const phone = normalizePhone(phoneRaw)
  if (!isValidPhone(phone)) return []

  const store = await readStore()
  const mine = store.bookings.filter((b) => b.phone === phone)
  if (mine.length === 0) return []

  // Refresh a limited number of active bookings to avoid CRM stampede
  const active = mine.filter((b) => !TERMINAL.has((b.status || '').toLowerCase())).slice(0, 8)
  const refreshedMap = new Map<number, MemberBooking>()
  await Promise.all(
    active.map(async (b) => {
      refreshedMap.set(b.order_id, await refreshOne(b))
    }),
  )

  let changed = false
  const next = store.bookings.map((b) => {
    const updated = refreshedMap.get(b.order_id)
    if (!updated) return b
    if (updated.updated_at !== b.updated_at || updated.status !== b.status) {
      changed = true
      return updated
    }
    return b
  })

  if (changed) {
    await writeStore({ bookings: next })
  }

  return next
    .filter((b) => b.phone === phone)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 30)
}
