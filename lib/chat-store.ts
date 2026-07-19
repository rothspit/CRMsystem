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
  /** anonymous | identified — never converted by merge */
  kind: 'anonymous' | 'identified'
  /**
   * For identified: the owning customer phone (matches c_{phone}).
   * For anonymous: staff-only memo label. Never moves messages into another thread.
   */
  phone?: string
  customer_name?: string
  notes?: string
}

type ChatStoreFile = {
  messages: ChatMessage[]
  sessions: Record<string, ChatSession>
}

const DATA_DIR = path.join(process.cwd(), 'data')
const STORE_PATH = path.join(DATA_DIR, 'chat-store.json')

/** Short in-memory cache to absorb chat polling bursts */
const READ_CACHE_MS = 1500
let storeCache: { at: number; data: ChatStoreFile } | null = null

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
  const kind: ChatSession['kind'] =
    raw.kind === 'identified' || raw.session_id.startsWith('c_')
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
  if (storeCache && Date.now() - storeCache.at < READ_CACHE_MS) {
    return storeCache.data
  }

  await ensureStore()
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8')
    const parsed = JSON.parse(raw) as ChatStoreFile
    const sessions: Record<string, ChatSession> = {}
    if (parsed.sessions && typeof parsed.sessions === 'object') {
      for (const [id, session] of Object.entries(parsed.sessions)) {
        // Drop legacy pin field if present
        const { pin: _pin, ...rest } = session as ChatSession & { pin?: string }
        sessions[id] = normalizeSession({ ...rest, session_id: id })
      }
    }
    const data = {
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      sessions,
    }
    storeCache = { at: Date.now(), data }
    return data
  } catch {
    const data = emptyStore()
    storeCache = { at: Date.now(), data }
    return data
  }
}

async function writeStore(store: ChatStoreFile): Promise<void> {
  await ensureStore()
  const tmp = `${STORE_PATH}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8')
  await fs.rename(tmp, STORE_PATH)
  storeCache = { at: Date.now(), data: store }
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function publicSession(session: ChatSession) {
  return { ...session, has_pin: false }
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

/** Count customer-sent messages on the identified thread for a phone. */
export async function countCustomerChatMessages(phoneRaw: string): Promise<number> {
  const phone = normalizePhone(phoneRaw)
  if (!isValidPhone(phone)) return 0
  const sessionId = customerSessionId(phone)
  const store = await readStore()
  return store.messages.filter((m) => m.session_id === sessionId && m.sender === 'user').length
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
 * Update staff-facing labels only.
 * NEVER moves messages or changes session_id (prevents accidental thread merges).
 */
export async function updateSessionCustomer(input: {
  sessionId: string
  phone?: string
  customerName?: string
  notes?: string
}): Promise<ReturnType<typeof publicSession>> {
  const store = await readStore()
  const current = store.sessions[input.sessionId]
  if (!current) throw new Error('not_found')

  const session = { ...current }

  if (input.phone !== undefined) {
    const phone = normalizePhone(input.phone)
    if (phone && !isValidPhone(phone)) throw new Error('invalid_phone')

    if (session.kind === 'identified') {
      // Identified thread phone is fixed to c_{phone}; reject changes that would retarget
      if (phone && customerSessionId(phone) !== session.session_id) {
        throw new Error('phone_locked')
      }
      session.phone = phone || session.phone
    } else {
      // Anonymous: phone is a staff memo only — does not convert or merge threads
      session.phone = phone || undefined
    }
  }

  if (input.customerName !== undefined) {
    session.customer_name = input.customerName.trim() || undefined
  }
  if (input.notes !== undefined) {
    session.notes = input.notes.trim() || undefined
  }

  const normalized = normalizeSession({ ...session, session_id: input.sessionId })
  // Preserve original kind — never upgrade anonymous → identified via label edits
  normalized.kind = current.kind
  if (current.kind === 'anonymous' && !current.session_id.startsWith('c_')) {
    normalized.kind = 'anonymous'
  }

  store.sessions[input.sessionId] = normalized
  await writeStore(store)
  return publicSession(normalized)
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
