import {
  createHash,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from 'crypto'
import { promisify } from 'util'

const scryptAsync = promisify(scrypt)

export const CUSTOMER_SESSION_COOKIE = 'ig_customer_session'
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 days

export function normalizePhone(raw: string): string {
  return raw.replace(/[^0-9]/g, '')
}

export function isValidPhone(phone: string): boolean {
  return phone.length >= 10 && phone.length <= 15
}

export function isValidPassword(password: string): boolean {
  return password.length >= 8 && password.length <= 128
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const derived = (await scryptAsync(password, salt, 64)) as Buffer
  return `${salt.toString('hex')}:${derived.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [saltHex, hashHex] = stored.split(':')
    if (!saltHex || !hashHex) return false
    const salt = Buffer.from(saltHex, 'hex')
    const expected = Buffer.from(hashHex, 'hex')
    const derived = (await scryptAsync(password, salt, 64)) as Buffer
    if (expected.length !== derived.length) return false
    return timingSafeEqual(expected, derived)
  } catch {
    return false
  }
}

export function createSessionToken(): string {
  return randomBytes(32).toString('hex')
}

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function publicCustomer(customer: {
  phone: string
  name?: string
  created_at: string
}) {
  return {
    phone: customer.phone,
    name: customer.name || '',
    created_at: customer.created_at,
  }
}

export function publicCustomerSafe(customer: {
  phone: string
  name?: string
  created_at: string
  updated_at?: string
}) {
  return {
    ...publicCustomer(customer),
    updated_at: customer.updated_at || customer.created_at,
  }
}
