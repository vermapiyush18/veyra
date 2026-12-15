import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

/** Clears the gateway pass and returns to the entrance. */
export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/welcome', request.url));
  response.cookies.delete('veyra_access');
  return response;
}
