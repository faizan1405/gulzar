import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/db';
import { corsPreflightResponse, applyCors } from '@/lib/cors';
import { isSiteSuspended } from '@/lib/maintenance';

export async function proxy(request: NextRequest) {
  const origin = request.headers.get('origin');
  const pathname = request.nextUrl.pathname;

  // Skip NextAuth routes and internal Next.js / favicon assets
  if (
    pathname.startsWith('/api/auth/') ||
    pathname.startsWith('/_next/') ||
    pathname === '/favicon.ico' ||
    pathname === '/icon.png' ||
    pathname === '/apple-icon.png'
  ) {
    return NextResponse.next();
  }

  // Handle CORS preflight early
  if (request.method === 'OPTIONS') {
    return corsPreflightResponse(origin);
  }

  // Reversible Maintenance / Hosting Suspension Mode (controlled by SITE_SUSPENDED=true|false)
  if (isSiteSuspended()) {
    if (pathname.startsWith('/api/')) {
      const apiResponse = NextResponse.json(
        {
          error: 'HOSTING_EXPIRED',
          message:
            'This website is currently unavailable because its hosting subscription has expired. Please renew your hosting plan to restore access.',
        },
        { status: 503 }
      );
      apiResponse.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      applyCors(apiResponse, origin);
      return apiResponse;
    }

    const rewriteUrl = new URL('/hosting-expired', request.url);
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-pathname', pathname);
    requestHeaders.set('x-site-suspended', 'true');

    const response = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  }

  // When SITE_SUSPENDED=false, redirect direct visits to /hosting-expired back to the homepage
  if (pathname === '/hosting-expired' || pathname.startsWith('/hosting-expired/')) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Admin route protection — login page is public
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    // Admin access requires both ADMIN role AND credentials-based auth.
    // A Google session can never reach admin pages, even if the role claim
    // somehow ended up set.
    let session;
    try {
      session = await auth();
    } catch {
      // Missing or invalid session token — treat as unauthenticated
    }
    const isAdmin =
      session?.user?.role === 'ADMIN' &&
      session?.user?.authMethod === 'CREDENTIALS';
    if (!isAdmin) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // session is guaranteed non-null here: isAdmin required role + authMethod
    const sess = session!;
    // Block suspended admins
    // if (sess.user.accountStatus === 'SUSPENDED') {
    //   return NextResponse.redirect(new URL('/suspended', request.url));
    // }

    // Invalidate session if tokenVersion has changed (password changed elsewhere)
    // const sessionTokenVersion = sess.user.tokenVersion || 1;
    // const dbUser = await prisma.user.findUnique({
    //   where: { id: sess.user.id },
    //   select: { tokenVersion: true },
    // });
    // if (dbUser && dbUser.tokenVersion !== sessionTokenVersion) {
    //   return NextResponse.redirect(new URL('/', request.url));
    // }
  }

  // Redirect legacy /premium URL to /packages
  if (pathname === '/premium') {
    return NextResponse.redirect(new URL('/packages', request.url), 301);
  }

  // Forward pathname via x-pathname header
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);
  const response = NextResponse.next({ request: { headers: requestHeaders } });

  // Apply CORS headers to all API responses
  if (pathname.startsWith('/api')) {
    applyCors(response, origin);
  } else {
    applyCors(response, origin);
  }

  return response;
}

export const config = {
  // Match all page and API routes EXCEPT NextAuth and static Next.js build assets.
  matcher: [
    '/',
    '/((?!api/auth|_next/static|_next/image|favicon\\.ico|icon\\.png|apple-icon\\.png).*)',
  ],
};
