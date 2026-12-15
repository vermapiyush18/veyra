import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const ENTRY_COOKIE = 'veyra_access';

function safeDestination(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  if (value.startsWith('/welcome') || value.startsWith('/login') || value.startsWith('/auth') || value.startsWith('/api')) return '/';
  if (value.startsWith('/admin') || value.startsWith('/client')) return '/';
  return value.split('#')[0] ?? '/';
}

/** Marks the gateway as passed and opens the public website. */
export async function GET(request: NextRequest) {
  const destination = safeDestination(request.nextUrl.searchParams.get('next'));
  const response = NextResponse.redirect(new URL(destination, request.url));
  response.cookies.set(ENTRY_COOKIE, '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
