// import { NextRequest, NextResponse } from 'next/server'
// import { getToken } from 'next-auth/jwt'
// import connect from './utils/db'
// import Restaurant from '@/models/Restaurant'

// export const config = {
//   matcher: ['/((?!api|_next/static|_next/image|favicon.ico|resources).*)'],
// }

// export async function middleware(request: NextRequest) {
//   const { pathname } = request.nextUrl
  
//   // Get the JWT token from session
//   const token = await getToken({
//     req: request,
//     secret: process.env.NEXTAUTH_SECRET || 'default-secret-key-change-in-production',
//   })

//   //Allow access to `/` and auth routes (`/login`, `/signup`) without redirection
//   if (pathname === '/' || pathname === '/login' || pathname === '/signup') {
  
//     // If user is authenticated and tries to access `/login` or `/signup`, redirect to `/`
//     if (token && (pathname === '/login' || pathname === '/signup')) {
//       return NextResponse.redirect(new URL('/', request.url));
//     }
//     return NextResponse.next();
  
//   }

//   // If user is not authenticated, redirect to `/login` for any other path
//   if (!token) {
//     const url = new URL('/login', request.url);
//     url.searchParams.set('callbackUrl', encodeURI(pathname));
//     return NextResponse.redirect(url);
//   }
  
//   // Check if the path matches /[resName]/dashboard
//   const resNameDashboardRegex = /^\/([^\/]+)\/dashboard\/?$/;
//   const match = pathname.match(resNameDashboardRegex);
  
//   if (match) {
//     const encodeName = match[1]
//     const resName = decodeURIComponent(encodeName);
    
//     try {
//       const verifyResponse = await fetch(`${request.nextUrl.origin}/api/restaurant/verify-ownership`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           userId: token?.id
//         })
//       })
      
//       const { verified } = await verifyResponse.json()
      
//       if (!verified) {
//         return new NextResponse('Forbidden - Access Denied', { status: 403 })
//       }
//     } catch (error) {
//       return new NextResponse('Internal Server Error', { status: 500 })
//     }
//   }
  
//   return NextResponse.next()
// }

import { NextResponse } from 'next/server'

export function middleware() {
  // This middleware does nothing and allows all requests to pass
  return NextResponse.next()
}