import { NextResponse, type NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  // Fast gate: no session cookie -> login page. Full role checks happen on each page (requireUser).
  if ((p.startsWith('/dashboard') || p.startsWith('/admin')) && !req.cookies.get('dda_session')) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  // Let the root layout know the path (tracking codes are only added to public pages)
  const h = new Headers(req.headers);
  h.set('x-pathname', p);
  return NextResponse.next({ request: { headers: h } });
}

export const config = { matcher: ['/((?!_next/static|_next/image|media/|logo.png|favicon.ico).*)'] };
