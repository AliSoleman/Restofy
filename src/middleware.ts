import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'

export const config = {
  matcher: '/api/:path*',
}

export function middleware(request: NextRequest) {
  
  if (request.nextUrl.pathname.startsWith('/api')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

}