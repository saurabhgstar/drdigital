import 'server-only';
import dns from 'node:dns/promises';
import net from 'node:net';

/** Fetch helpers that refuse private / internal addresses, so the public analyzer
 * cannot be used to probe our own server network (SSRF protection). */

const allowPrivate = () => process.env.ALLOW_PRIVATE_HOSTS === 'true' && process.env.NODE_ENV !== 'production';

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 10 || a === 127 || a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  const x = ip.toLowerCase();
  if (x.startsWith('::ffff:')) return isPrivateIp(x.slice(7));
  return x === '::1' || x === '::' || x.startsWith('fc') || x.startsWith('fd') || x.startsWith('fe80');
}

export function normalizeUrl(input: string): URL {
  let s = input.trim();
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  const u = new URL(s);
  if (!['http:', 'https:'].includes(u.protocol)) throw new Error('Only http and https websites can be analyzed.');
  if (u.username || u.password) throw new Error('URLs with login details are not allowed.');
  if (u.port && !['80', '443'].includes(u.port) && !allowPrivate()) throw new Error('Only standard web ports (80/443) are allowed.');
  u.hash = '';
  return u;
}

async function assertPublic(u: URL) {
  if (allowPrivate()) return;
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal') || host.endsWith('.local')) {
    throw new Error('This address cannot be analyzed.');
  }
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
  if (!addrs.length) throw new Error('Domain could not be found.');
  for (const a of addrs) if (isPrivateIp(a.address)) throw new Error('This address cannot be analyzed.');
}

export interface SafeResponse {
  url: string;
  status: number;
  headers: Headers;
  body: string;
  bytes: number;
  ms: number;
  redirects: string[];
}

const UA = 'Mozilla/5.0 (compatible; DrDigitalAdsSEOBot/1.0; +https://drdigitalads.com/seo-analyzer)';

/** GET with manual redirects (each hop re-checked), timeout and size cap. */
export async function safeFetch(
  input: string | URL,
  opts: { method?: 'GET' | 'HEAD'; timeoutMs?: number; maxBytes?: number; maxRedirects?: number } = {}
): Promise<SafeResponse> {
  const { method = 'GET', timeoutMs = 15000, maxBytes = 5_000_000, maxRedirects = 5 } = opts;
  let url = typeof input === 'string' ? normalizeUrl(input) : input;
  const redirects: string[] = [];
  const start = Date.now();
  for (let hop = 0; hop <= maxRedirects; hop++) {
    await assertPublic(url);
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetch(url, {
        method,
        redirect: 'manual',
        signal: ctrl.signal,
        headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
      });
    } finally {
      clearTimeout(t);
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      redirects.push(url.toString());
      url = normalizeUrl(new URL(res.headers.get('location')!, url).toString());
      continue;
    }
    let body = '';
    let bytes = 0;
    if (method === 'GET' && res.body) {
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > maxBytes) {
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
      body = new TextDecoder('utf-8', { fatal: false }).decode(Buffer.concat(chunks));
    }
    return { url: url.toString(), status: res.status, headers: res.headers, body, bytes, ms: Date.now() - start, redirects };
  }
  throw new Error('Too many redirects.');
}
