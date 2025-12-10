import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect /dashboard routes (Business Owner portal)
  if (pathname.startsWith('/dashboard')) {
    // Get token and role from cookies or headers
    const token = request.cookies.get('accessToken')?.value;
    const role = request.cookies.get('userRole')?.value;

    // If no token, redirect to login
    if (!token) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }

    // If role is not BUSINESS_OWNER, redirect to login
    if (role !== 'BUSINESS_OWNER') {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }

  // Only protect /admin routes (Admin portal)
  if (pathname.startsWith('/admin')) {
    const token = request.cookies.get('accessToken')?.value;
    const role = request.cookies.get('userRole')?.value;

    if (!token) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }

    if (role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
  ],
};
