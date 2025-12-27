import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/auth/cookie-name';
const PROTECTED_PREFIXES = ['/profile', '/favorites'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip static and public assets.
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/public')
  ) {
    return NextResponse.next();
  }

  const isProtectedPrefix = PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  const isRecipeCreate = pathname === '/recipes/new' || pathname.startsWith('/recipes/new/');
  const isRecipeEdit = /^\/recipes\/[^/]+\/edit/.test(pathname);
  const needsAuth = isProtectedPrefix || isRecipeCreate || isRecipeEdit;

  if (!needsAuth) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/auth/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
