// import { NextRequest, NextResponse } from 'next/server'
// import { getToken } from 'next-auth/jwt'

// export const config = {
//   matcher: [
//     '/((?!api|_next|favicon.ico|resources|login|signup|profile|subscriptions|dashboard|forget-password|new-password|otp).*)'
//   ],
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
//   //check if the restaurant available 


//   const pathSegments = pathname.split('/').filter(Boolean);

//   // Check if the path matches /[resName]/dashboard
//   if (pathSegments.length >= 2 && pathSegments[1] === 'dashboard') {
//     const resName = decodeURIComponent(pathSegments[0]);

//     try {
//       const verifyResponse = await fetch(`${request.nextUrl.origin}/api/restaurant/verify-ownership`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Cookie': request.headers.get('Cookie') || '',
//         },
//         body: JSON.stringify({
//           userId: token?.id,
//           name: resName
//         })
//       })

//       if (!verifyResponse.ok) {
//         throw new Error('Failed to verify ownership');
//       }

//       const { verified } = await verifyResponse.json();

//       if (!verified) {
//         const referer = request.headers.get('referer');
//         const redirectUrl = new URL(referer || '/', request.url);
//         redirectUrl.searchParams.set('error', 'forbidden');
//         return NextResponse.redirect(redirectUrl);
//       }
//     } catch (error) {
//       console.error('Ownership verification failed:', error);
//       return new NextResponse('Internal Server Error', { status: 500 });
//     }
//   }

//   if (pathSegments.length > 0) {
//     const firstSegment = pathSegments[0];
//     const reservedRoutes = [
//       'login',
//       'signup',
//       'profile',
//       'dashboard',
//       'subscriptions',
//       'forget-password',
//       'new-password',
//       'otp',
//       'api',
//       '_next',
//       'resources'
//     ];


//     if (!reservedRoutes.includes(firstSegment) && !firstSegment.includes('.')) {
//       const resName = decodeURIComponent(firstSegment);

//       try {
//         const availabilityResponse = await fetch(`${request.nextUrl.origin}/api/restaurant/verify-availability`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Cookie': request.headers.get('Cookie') || '',
//           },
//           body: JSON.stringify({
//             restaurantName: resName,
//             userId: token?.id
//           })
//         });

//         if (!availabilityResponse.ok) {
//           throw new Error('Availability check failed');
//         }

//         const availabilityData = await availabilityResponse.json();

//         if (!availabilityData.exists) {
//           return NextResponse.redirect(new URL('/', request.url));
//         }

//         if (!availabilityData.isActive) {
//           if (availabilityData.isOwner) {
//             return NextResponse.redirect(new URL(`/${resName}/subscriptions`, request.url));
//           } else {
//             return NextResponse.redirect(new URL('/', request.url));
//           }
//         }
//       } catch (error) {
//         console.error('Availability check failed:', error);
//         return NextResponse.next();
//       }
//     }
//   }



//   return NextResponse.next()
// }

import { NextResponse } from 'next/server'

export function middleware() {
  // This middleware does nothing and allows all requests to pass
  return NextResponse.next()
}