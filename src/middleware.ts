import { NextRequest, NextResponse } from 'next/server';

const PREVIEW_COOKIE_NAME = 'bh_store_preview';
const DEFAULT_PREVIEW_SECRET = 'bh_preview_9f82d1c6e4a7b390';

// Paths that must always be accessible
const PUBLIC_FILE_EXTENSIONS = /\.(?:ico|png|jpg|jpeg|svg|webp|gif|mp4|webm|glb|gltf|css|js|woff|woff2|ttf|eot|json|txt|xml)$/i;

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const isComingSoonActive = process.env.NEXT_PUBLIC_COMING_SOON_MODE === 'true';
  const previewSecret = process.env.STORE_PREVIEW_SECRET || DEFAULT_PREVIEW_SECRET;

  // 1. Always allow Next.js internals, API routes, static assets, and favicon
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/favicon.ico' ||
    PUBLIC_FILE_EXTENSIONS.test(pathname)
  ) {
    return NextResponse.next();
  }

  // 2. Handle team lock command (?preview=lock)
  if (searchParams.get('preview') === 'lock') {
    const nextUrl = req.nextUrl.clone();
    nextUrl.searchParams.delete('preview');
    nextUrl.pathname = '/';
    const response = NextResponse.redirect(nextUrl);
    response.cookies.delete(PREVIEW_COOKIE_NAME);
    return response;
  }

  // 3. Handle team unlock via secret passkey URL
  const requestedPreviewKey = searchParams.get('preview');
  if (requestedPreviewKey && requestedPreviewKey === previewSecret) {
    const nextUrl = req.nextUrl.clone();
    nextUrl.searchParams.delete('preview');
    // If unlocking at root, keep them at root with store preview unlocked
    const response = NextResponse.redirect(nextUrl);
    response.cookies.set({
      name: PREVIEW_COOKIE_NAME,
      value: `unlocked_${previewSecret}`,
      path: '/',
      httpOnly: false, // Accessible to client if needed
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
    return response;
  }

  // 4. Check if current user has an active unlocked preview cookie
  const previewCookie = req.cookies.get(PREVIEW_COOKIE_NAME)?.value;
  const isTeamUnlocked = previewCookie === `unlocked_${previewSecret}`;

  // If coming soon mode is OFF or user is an unlocked team member, allow normal browsing
  if (!isComingSoonActive || isTeamUnlocked) {
    return NextResponse.next();
  }

  // 5. PUBLIC VISITOR in Coming Soon Mode:
  // Allow direct access to /early if they are completing the reservation
  if (pathname === '/early') {
    return NextResponse.next();
  }

  // For the root / or any other store page, rewrite directly to the Coming Soon page
  // This keeps the URL in the address bar clean (https://beyondhumansshop.com)
  const comingSoonUrl = req.nextUrl.clone();
  comingSoonUrl.pathname = '/coming-soon';
  return NextResponse.rewrite(comingSoonUrl);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

