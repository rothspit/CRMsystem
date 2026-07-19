import { NextResponse } from 'next/server'
import {
  CUSTOMER_SESSION_COOKIE,
  SESSION_TTL_MS,
} from '@/lib/customer-auth'

export function setCustomerSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set({
    name: CUSTOMER_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  })
}

export function clearCustomerSessionCookie(res: NextResponse): void {
  res.cookies.set({
    name: CUSTOMER_SESSION_COOKIE,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
}
