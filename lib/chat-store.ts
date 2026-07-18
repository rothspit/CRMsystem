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
}

type ChatStoreFile = {
  messages: ChatMessage[]
  sessions: Record<string, ChatSession>
}

const DATA_DIR = path.join(process.cwd(), 'data')
const STORE_PATH = path.join(DATA_DIR, 'chat-store.json')

function emptyStore(): ChatStoreFile {
  return { messages: [], sessions: {} }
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
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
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
  if (!content) {
    throw new Error('empty_message')
  }
  if (content.length > 2000) {
    throw new Error('message_too_long')
  }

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
  store.sessions[input.sessionId] = {
    session_id: input.sessionId,
    created_at: existing?.created_at || now,
    updated_at: now,
    last_message: content.slice(0, 120),
    last_sender: input.sender,
    unread_for_staff:
      input.sender === 'user'
        ? (existing?.unread_for_staff || 0) + 1
        : existing?.unread_for_staff || 0,
  }

  // Keep store bounded
  if (store.messages.length > 5000) {
    store.messages = store.messages.slice(-4000)
  }

  await writeStore(store)
  return message
}

export async function listSessions(): Promise<ChatSession[]> {
  const store = await readStore()
  return Object.values(store.sessions).sort((a, b) =>
    b.updated_at.localeCompare(a.updated_at),
  )
}

export async function markSessionRead(sessionId: string): Promise<void> {
  const store = await readStore()
  const session = store.sessions[sessionId]
  if (!session) return
  session.unread_for_staff = 0
  store.sessions[sessionId] = session
  await writeStore(store)
}
