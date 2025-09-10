import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

// Only run middleware on protected routes
export const config = {
  matcher: [
    '/',
    '/login',
    '/signup',
    '/:restaurant/dashboard/:path*',
    '/:restaurant'
  ]
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET || 'default-secret-key-change-in-production',
  })
  const publicPaths = [
    '/',
    '/login',
    '/signup',
    '/forget-password',
    '/otp',
    '/new-password',
    '/restaurants',
    '/demo',
    '/demo/cart',
    '/demo/product-details',

  ]

  // Allow unauthenticated access to public paths
  if (publicPaths.includes(pathname)) {
    if (token && (pathname === '/login' || pathname === '/signup')) {
      return NextResponse.redirect(new URL('/', request.url))
    }
    return NextResponse.next()
  }

  // Allow access to `/`, `/login`, `/signup` for unauthenticated users
  if (pathname === '/' || pathname === '/login' || pathname === '/signup') {
    if (token && (pathname === '/login' || pathname === '/signup')) {
      return NextResponse.redirect(new URL('/', request.url))
    }
    return NextResponse.next()
  }

  // Require auth for all other matched routes
  if (!token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', encodeURIComponent(pathname))
    return NextResponse.redirect(loginUrl)
  }

  const pathSegments = pathname.split('/').filter(Boolean)

  // ─── Check Ownership for /[restaurant]/dashboard/... ──────────────────────
  if (pathSegments.length >= 2 && pathSegments[1] === 'dashboard') {
    const resName = decodeURIComponent(pathSegments[0])

    try {
      const verifyResponse = await fetch(`${process.env.INTERNAL_API_URL || 'http://app:3000'}/api/restaurant/verify-ownership`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': request.headers.get('Cookie') || '',
        },
        body: JSON.stringify({
          userId: token?.id,
          name: resName
        })
      })

      if (!verifyResponse.ok) throw new Error('Failed to verify ownership')

      const { verified } = await verifyResponse.json()

      if (!verified) {
        const referer = request.headers.get('referer')
        const redirectUrl = new URL(referer || '/', request.url)
        redirectUrl.searchParams.set('error', 'forbidden')
        return NextResponse.redirect(redirectUrl)
      }
    } catch (error) {
      console.error('Ownership verification failed:', error)
      return new NextResponse('Internal Server Error', { status: 500 })
    }
  }
  const p = [
    '/profile',
    '/subscriptions',
    '/orders',
    '/restaurants'
  ]
  if (pathSegments.length >= 1 && !p.includes(pathname) ) {
    const resName = decodeURIComponent(pathSegments[0])
    try {
      const availabilityResponse = await fetch(`${process.env.INTERNAL_API_URL || 'http://app:3000'}/api/restaurant/verify-availability`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': request.headers.get('Cookie') || '',
        },
        body: JSON.stringify({
          restaurantName: resName,
          userId: token?.id
        })
      })

      if (!availabilityResponse.ok) throw new Error('Availability check failed')

      const availabilityData = await availabilityResponse.json()

      if (!availabilityData.exists) {
        return NextResponse.redirect(new URL('/', request.url))
      }

      if (!availabilityData.isActive) {
        if (availabilityData.isOwner) {
          return NextResponse.redirect(new URL(`/subscriptions`, request.url))
        } else {
          return NextResponse.redirect(new URL('/', request.url))
        }
      }
    } catch (error) {
      console.error('Availability check failed:', error)
      return NextResponse.next()
    }
  }

  return NextResponse.next()
}

