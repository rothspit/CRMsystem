import { promises as fs } from 'fs'
import path from 'path'

export type ChatSender = 'user' | 'staff'

export type ChatMessage = {
  id: string
  session_id: string
  content: string
  sender: ChatSender
  created_at: string
}

export type ChatSession = {
  session_id: string
  created_at: string
  updated_at: string
  last_message: string
  last_sender: ChatSender
  unread_for_staff: number
  /** anonymous | identified */
  kind: 'anonymous' | 'identified'
  phone?: string
  customer_name?: string
  /** optional 4-digit access code for identified threads */
  pin?: string
  notes?: string
}

type ChatStoreFile = {
  messages: ChatMessage[]
  sessions: Record<string, ChatSession>
}

const DATA_DIR = path.join(process.cwd(), 'data')
const STORE_PATH = path.join(DATA_DIR, 'chat-store.json')

export function normalizePhone(raw: string): string {
  return raw.replace(/[^0-9]/g, '')
}

export function isValidPhone(phone: string): boolean {
  return phone.length >= 10 && phone.length <= 15
}

export function customerSessionId(phone: string): string {
  return `c_${phone}`
}

export function isValidSessionId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{8,80}$/.test(id)
}

function emptyStore(): ChatStoreFile {
  return { messages: [], sessions: {} }
}

function normalizeSession(raw: Partial<ChatSession> & { session_id: string }): ChatSession {
  const phone = raw.phone ? normalizePhone(raw.phone) : undefined
  const kind =
    raw.kind === 'identified' || (phone && raw.session_id === customerSessionId(phone))
      ? 'identified'
      : 'anonymous'

  return {
    session_id: raw.session_id,
    created_at: raw.created_at || new Date().toISOString(),
    updated_at: raw.updated_at || raw.created_at || new Date().toISOString(),
    last_message: raw.last_message || '',
    last_sender: raw.last_sender || 'user',
    unread_for_staff: raw.unread_for_staff || 0,
    kind,
    phone: phone || undefined,
    customer_name: raw.customer_name?.trim() || undefined,
    pin: raw.pin?.replace(/[^0-9]/g, '').slice(0, 4) || undefined,
    notes: raw.notes?.trim() || undefined,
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

async function readStore(): Promise<ChatStoreFile> {
  await ensureStore()
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8')
    const parsed = JSON.parse(raw) as ChatStoreFile
    const sessions: Record<string, ChatSession> = {}
    if (parsed.sessions && typeof parsed.sessions === 'object') {
      for (const [id, session] of Object.entries(parsed.sessions)) {
        sessions[id] = normalizeSession({ ...session, session_id: id })
      }
    }
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      sessions,
    }
  } catch {
    return emptyStore()
  }
}

async function writeStore(store: ChatStoreFile): Promise<void> {
  await ensureStore()
  const tmp = `${STORE_PATH}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8')
  await fs.rename(tmp, STORE_PATH)
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function publicSession(session: ChatSession): Omit<ChatSession, 'pin'> & { has_pin: boolean } {
  const { pin, ...rest } = session
  return { ...rest, has_pin: Boolean(pin) }
}

export async function getSession(sessionId: string): Promise<ChatSession | null> {
  const store = await readStore()
  return store.sessions[sessionId] || null
}

export async function listMessages(sessionId: string): Promise<ChatMessage[]> {
  const store = await readStore()
  return store.messages
    .filter((m) => m.session_id === sessionId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export async function addMessage(input: {
  sessionId: string
  content: string
  sender: ChatSender
}): Promise<ChatMessage> {
  const content = input.content.trim()
  if (!content) throw new Error('empty_message')
  if (content.length > 2000) throw new Error('message_too_long')
  if (!isValidSessionId(input.sessionId)) throw new Error('session_invalid')

  const store = await readStore()
  const now = new Date().toISOString()
  const message: ChatMessage = {
    id: newId(),
    session_id: input.sessionId,
    content,
    sender: input.sender,
    created_at: now,
  }

  store.messages.push(message)

  const existing = store.sessions[input.sessionId]
  const phoneFromId = input.sessionId.startsWith('c_')
    ? normalizePhone(input.sessionId.slice(2))
    : undefined

  store.sessions[input.sessionId] = normalizeSession({
    ...(existing || {}),
    session_id: input.sessionId,
    created_at: existing?.created_at || now,
    updated_at: now,
    last_message: content.slice(0, 120),
    last_sender: input.sender,
    unread_for_staff:
      input.sender === 'user'
        ? (existing?.unread_for_staff || 0) + 1
        : existing?.unread_for_staff || 0,
    kind: existing?.kind || (phoneFromId ? 'identified' : 'anonymous'),
    phone: existing?.phone || phoneFromId,
  })

  if (store.messages.length > 5000) {
    store.messages = store.messages.slice(-4000)
  }

  await writeStore(store)
  return message
}

export async function listSessions(query?: string): Promise<ReturnType<typeof publicSession>[]> {
  const store = await readStore()
  let sessions = Object.values(store.sessions)
  if (query?.trim()) {
    const q = query.trim().toLowerCase()
    const qDigits = normalizePhone(query)
    sessions = sessions.filter((s) => {
      return (
        s.session_id.toLowerCase().includes(q) ||
        (s.customer_name || '').toLowerCase().includes(q) ||
        (s.phone || '').includes(qDigits) ||
        (s.notes || '').toLowerCase().includes(q) ||
        (s.last_message || '').toLowerCase().includes(q)
      )
    })
  }
  return sessions
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map(publicSession)
}

export async function markSessionRead(sessionId: string): Promise<void> {
  const store = await readStore()
  const session = store.sessions[sessionId]
  if (!session) return
  session.unread_for_staff = 0
  store.sessions[sessionId] = session
  await writeStore(store)
}

/**
 * Bind a chat thread to a customer phone number.
 * Merges an anonymous session into the customer thread when provided.
 */
export async function identifyCustomer(input: {
  phone: string
  customerName?: string
  pin?: string
  fromSessionId?: string
}): Promise<{ session: ReturnType<typeof publicSession>; merged: boolean }> {
  const phone = normalizePhone(input.phone)
  if (!isValidPhone(phone)) throw new Error('invalid_phone')

  const pin = input.pin?.replace(/[^0-9]/g, '').slice(0, 4) || ''
  if (input.pin && pin.length !== 4) throw new Error('invalid_pin')

  const store = await readStore()
  const sessionId = customerSessionId(phone)
  const now = new Date().toISOString()
  let existing = store.sessions[sessionId]
  let merged = false

  if (existing?.pin && pin && existing.pin !== pin) {
    throw new Error('pin_mismatch')
  }
  if (existing?.pin && !pin) {
    throw new Error('pin_required')
  }

  if (!existing) {
    existing = normalizeSession({
      session_id: sessionId,
      created_at: now,
      updated_at: now,
      last_message: '',
      last_sender: 'user',
      unread_for_staff: 0,
      kind: 'identified',
      phone,
      customer_name: input.customerName,
      pin: pin || undefined,
    })
  } else {
    existing = normalizeSession({
      ...existing,
      kind: 'identified',
      phone,
      customer_name: input.customerName?.trim() || existing.customer_name,
      pin: existing.pin || pin || undefined,
      updated_at: now,
    })
  }

  const fromId = input.fromSessionId?.trim()
  if (fromId && fromId !== sessionId && isValidSessionId(fromId) && store.sessions[fromId]) {
    const from = store.sessions[fromId]
    if (from.kind === 'anonymous') {
      for (const msg of store.messages) {
        if (msg.session_id === fromId) {
          msg.session_id = sessionId
          merged = true
        }
      }
      existing.unread_for_staff += from.unread_for_staff || 0
      if (!existing.last_message && from.last_message) {
        existing.last_message = from.last_message
        existing.last_sender = from.last_sender
      }
      if (from.updated_at > existing.updated_at) {
        existing.updated_at = from.updated_at
        existing.last_message = from.last_message
        existing.last_sender = from.last_sender
      }
      delete store.sessions[fromId]
    }
  }

  store.sessions[sessionId] = existing
  await writeStore(store)
  return { session: publicSession(existing), merged }
}

export async function updateSessionCustomer(input: {
  sessionId: string
  phone?: string
  customerName?: string
  notes?: string
  pin?: string | null
}): Promise<ReturnType<typeof publicSession>> {
  const store = await readStore()
  const current = store.sessions[input.sessionId]
  if (!current) throw new Error('not_found')

  let sessionId = input.sessionId
  let session = { ...current }

  if (input.phone !== undefined) {
    const phone = normalizePhone(input.phone)
    if (phone && !isValidPhone(phone)) throw new Error('invalid_phone')

    if (phone) {
      const targetId = customerSessionId(phone)
      if (targetId !== sessionId) {
        // Move thread onto customer key
        for (const msg of store.messages) {
          if (msg.session_id === sessionId) msg.session_id = targetId
        }
        const existingTarget = store.sessions[targetId]
        delete store.sessions[sessionId]
        sessionId = targetId
        session = normalizeSession({
          ...session,
          ...(existingTarget || {}),
          session_id: targetId,
          kind: 'identified',
          phone,
          customer_name:
            input.customerName?.trim() ||
            session.customer_name ||
            existingTarget?.customer_name,
          notes: input.notes ?? session.notes ?? existingTarget?.notes,
          unread_for_staff:
            (session.unread_for_staff || 0) + (existingTarget?.unread_for_staff || 0),
          updated_at: new Date().toISOString(),
        })
      } else {
        session.phone = phone
        session.kind = 'identified'
      }
    }
  }

  if (input.customerName !== undefined) {
    session.customer_name = input.customerName.trim() || undefined
  }
  if (input.notes !== undefined) {
    session.notes = input.notes.trim() || undefined
  }
  if (input.pin !== undefined) {
    if (input.pin === null || input.pin === '') {
      session.pin = undefined
    } else {
      const pin = String(input.pin).replace(/[^0-9]/g, '').slice(0, 4)
      if (pin.length !== 4) throw new Error('invalid_pin')
      session.pin = pin
    }
  }

  session = normalizeSession({ ...session, session_id: sessionId })
  store.sessions[sessionId] = session
  await writeStore(store)
  return publicSession(session)
}

export async function ensureCustomerSession(input: {
  phone: string
  customerName?: string
}): Promise<ReturnType<typeof publicSession>> {
  const phone = normalizePhone(input.phone)
  if (!isValidPhone(phone)) throw new Error('invalid_phone')
  const store = await readStore()
  const sessionId = customerSessionId(phone)
  const now = new Date().toISOString()
  const existing = store.sessions[sessionId]
  const session = normalizeSession({
    ...(existing || {
      session_id: sessionId,
      created_at: now,
      last_message: '',
      last_sender: 'staff',
      unread_for_staff: 0,
    }),
    session_id: sessionId,
    kind: 'identified',
    phone,
    customer_name: input.customerName?.trim() || existing?.customer_name,
    updated_at: existing?.updated_at || now,
  })
  store.sessions[sessionId] = session
  await writeStore(store)
  return publicSession(session)
}
