import { NextResponse, type NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  // One public address: send www and the old temporary hostingersite address to https://drdigitalads.com
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
  if (host === 'www.drdigitalads.com' || host.endsWith('.hostingersite.com')) {
    return NextResponse.redirect(`https://drdigitalads.com${p}${req.nextUrl.search}`, 301);
  }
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
