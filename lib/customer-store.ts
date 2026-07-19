import { promises as fs } from 'fs'
import path from 'path'
import {
  SESSION_TTL_MS,
  createSessionToken,
  hashPassword,
  hashSessionToken,
  isValidPassword,
  isValidPhone,
  normalizePhone,
  verifyPassword,
} from '@/lib/customer-auth'
import {
  CustomerStats,
  castInteractionKey,
  emptyStats,
  normalizeStats,
} from '@/lib/member-rank'

export type CustomerRecord = {
  phone: string
  name?: string
  password_hash: string
  created_at: string
  updated_at: string
  stats: CustomerStats
}

export type SessionRecord = {
  phone: string
  created_at: string
  expires_at: string
}

type CustomerStoreFile = {
  customers: Record<string, CustomerRecord>
  sessions: Record<string, SessionRecord>
}

const DATA_DIR = path.join(process.cwd(), 'data')
const STORE_PATH = path.join(DATA_DIR, 'customers.json')

function emptyStore(): CustomerStoreFile {
  return { customers: {}, sessions: {} }
}

function normalizeCustomer(raw: Partial<CustomerRecord> & { phone: string }): CustomerRecord {
  return {
    phone: raw.phone,
    name: raw.name?.trim() || undefined,
    password_hash: raw.password_hash || '',
    created_at: raw.created_at || new Date().toISOString(),
    updated_at: raw.updated_at || raw.created_at || new Date().toISOString(),
    stats: normalizeStats(raw.stats),
  }
}

async function ensureStore(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(STORE_PATH)
  } catch {
    await fs.writeFile(STORE_PATH, JSON.stringify(emptyStore(), null, 2), 'utf8')
  }
}

async function readStore(): Promise<CustomerStoreFile> {
  await ensureStore()
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8')
    const parsed = JSON.parse(raw) as CustomerStoreFile
    const customers: Record<string, CustomerRecord> = {}
    if (parsed.customers && typeof parsed.customers === 'object') {
      for (const [phone, customer] of Object.entries(parsed.customers)) {
        customers[phone] = normalizeCustomer({ ...customer, phone })
      }
    }
    return {
      customers,
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
    }
  } catch {
    return emptyStore()
  }
}

async function writeStore(store: CustomerStoreFile): Promise<void> {
  await ensureStore()
  const tmp = `${STORE_PATH}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8')
  await fs.rename(tmp, STORE_PATH)
}

function pruneExpiredSessions(store: CustomerStoreFile): void {
  const now = Date.now()
  for (const [tokenHash, session] of Object.entries(store.sessions)) {
    if (new Date(session.expires_at).getTime() <= now) {
      delete store.sessions[tokenHash]
    }
  }
}

export async function registerCustomer(input: {
  phone: string
  password: string
  name?: string
}): Promise<{ customer: CustomerRecord; token: string }> {
  const phone = normalizePhone(input.phone)
  if (!isValidPhone(phone)) throw new Error('invalid_phone')
  if (!isValidPassword(input.password)) throw new Error('invalid_password')

  const store = await readStore()
  if (store.customers[phone]) throw new Error('phone_taken')

  const now = new Date().toISOString()
  const customer: CustomerRecord = {
    phone,
    name: input.name?.trim() || undefined,
    password_hash: await hashPassword(input.password),
    created_at: now,
    updated_at: now,
    stats: emptyStats(),
  }
  store.customers[phone] = customer

  const token = createSessionToken()
  store.sessions[hashSessionToken(token)] = {
    phone,
    created_at: now,
    expires_at: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
  }

  pruneExpiredSessions(store)
  await writeStore(store)
  return { customer, token }
}

export async function loginCustomer(input: {
  phone: string
  password: string
}): Promise<{ customer: CustomerRecord; token: string } | null> {
  const phone = normalizePhone(input.phone)
  if (!isValidPhone(phone) || !isValidPassword(input.password)) {
    return null
  }

  const store = await readStore()
  const customer = store.customers[phone]
  const dummyHash =
    '00000000000000000000000000000000:00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
  const ok = await verifyPassword(input.password, customer?.password_hash || dummyHash)
  if (!customer || !ok) return null

  pruneExpiredSessions(store)
  const token = createSessionToken()
  const now = new Date().toISOString()
  store.sessions[hashSessionToken(token)] = {
    phone,
    created_at: now,
    expires_at: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
  }
  await writeStore(store)
  return { customer: normalizeCustomer(customer), token }
}

export async function logoutSession(token: string | undefined): Promise<void> {
  if (!token) return
  const store = await readStore()
  delete store.sessions[hashSessionToken(token)]
  await writeStore(store)
}

export async function getCustomerBySession(
  token: string | undefined,
): Promise<CustomerRecord | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null

  const store = await readStore()
  pruneExpiredSessions(store)
  const session = store.sessions[hashSessionToken(token)]
  if (!session) {
    await writeStore(store)
    return null
  }

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    delete store.sessions[hashSessionToken(token)]
    await writeStore(store)
    return null
  }

  const customer = store.customers[session.phone]
  if (!customer) {
    delete store.sessions[hashSessionToken(token)]
    await writeStore(store)
    return null
  }

  session.expires_at = new Date(Date.now() + SESSION_TTL_MS).toISOString()
  store.sessions[hashSessionToken(token)] = session
  await writeStore(store)
  return normalizeCustomer(customer)
}

export async function getCustomerByPhone(phoneRaw: string): Promise<CustomerRecord | null> {
  const phone = normalizePhone(phoneRaw)
  if (!isValidPhone(phone)) return null
  const store = await readStore()
  const customer = store.customers[phone]
  return customer ? normalizeCustomer(customer) : null
}

export async function listCustomers(): Promise<CustomerRecord[]> {
  const store = await readStore()
  return Object.values(store.customers)
    .map(normalizeCustomer)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
}

export async function recordCustomerVisit(input: {
  phone: string
  castName?: string
  castId?: string
  count?: number
}): Promise<CustomerRecord> {
  const phone = normalizePhone(input.phone)
  if (!isValidPhone(phone)) throw new Error('invalid_phone')

  const store = await readStore()
  const customer = store.customers[phone]
  if (!customer) throw new Error('not_found')

  const stats = normalizeStats(customer.stats)
  const now = new Date().toISOString()
  const inc = Math.max(1, Math.min(20, Number(input.count) || 1))
  stats.visits += inc
  stats.last_visit_at = now

  const castName = input.castName?.trim()
  if (castName) {
    const key = castInteractionKey({
      castId: input.castId,
      castName,
    })
    const prev = stats.cast_interactions[key]
    stats.cast_interactions[key] = {
      cast_id: input.castId,
      cast_name: castName,
      count: (prev?.count || 0) + inc,
      last_at: now,
    }
  }

  customer.stats = stats
  customer.updated_at = now
  store.customers[phone] = customer
  await writeStore(store)
  return normalizeCustomer(customer)
}

export async function recordCastInteractionOnly(input: {
  phone: string
  castName: string
  castId?: string
  count?: number
}): Promise<CustomerRecord> {
  const phone = normalizePhone(input.phone)
  if (!isValidPhone(phone)) throw new Error('invalid_phone')
  const castName = input.castName.trim()
  if (!castName) throw new Error('cast_required')

  const store = await readStore()
  const customer = store.customers[phone]
  if (!customer) throw new Error('not_found')

  const stats = normalizeStats(customer.stats)
  const now = new Date().toISOString()
  const inc = Math.max(1, Math.min(20, Number(input.count) || 1))
  const key = castInteractionKey({ castId: input.castId, castName })
  const prev = stats.cast_interactions[key]
  stats.cast_interactions[key] = {
    cast_id: input.castId,
    cast_name: castName,
    count: (prev?.count || 0) + inc,
    last_at: now,
  }

  customer.stats = stats
  customer.updated_at = now
  store.customers[phone] = customer
  await writeStore(store)
  return normalizeCustomer(customer)
}

export async function updateCustomerStats(input: {
  phone: string
  visits?: number
  manualBonus?: number
  name?: string
}): Promise<CustomerRecord> {
  const phone = normalizePhone(input.phone)
  if (!isValidPhone(phone)) throw new Error('invalid_phone')

  const store = await readStore()
  const customer = store.customers[phone]
  if (!customer) throw new Error('not_found')

  const stats = normalizeStats(customer.stats)
  if (input.visits !== undefined) {
    if (!Number.isFinite(input.visits) || input.visits < 0) throw new Error('invalid_visits')
    stats.visits = Math.floor(input.visits)
  }
  if (input.manualBonus !== undefined) {
    if (!Number.isFinite(input.manualBonus) || input.manualBonus < 0) {
      throw new Error('invalid_bonus')
    }
    stats.manual_bonus = Math.floor(input.manualBonus)
  }
  if (input.name !== undefined) {
    customer.name = input.name.trim() || undefined
  }

  customer.stats = stats
  customer.updated_at = new Date().toISOString()
  store.customers[phone] = customer
  await writeStore(store)
  return normalizeCustomer(customer)
}
