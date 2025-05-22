import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

// Auth-protected routes
const protectedRoutes = [
  '/profile',
  '/dashboard',
  '/restaurant/new',
  '/orders',
  '/settings',
]

// Routes that should not be accessible if user is authenticated
const authRoutes = ['/login', '/signup']

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|resources).*)'],
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Get the JWT token from session
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET || 'default-secret-key-change-in-production',
  })
  
  // Check if the path is a protected route and user is not authenticated
  if (protectedRoutes.some(route => pathname.startsWith(route)) && !token) {
    const url = new URL('/login', request.url)
    url.searchParams.set('callbackUrl', encodeURI(pathname))
    return NextResponse.redirect(url)
  }
  
  // Check if the path is an auth route and user is already authenticated
  if (authRoutes.includes(pathname) && token) {
    return NextResponse.redirect(new URL('/', request.url))
  }
  
  return NextResponse.next()
}