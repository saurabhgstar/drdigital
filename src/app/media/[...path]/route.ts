import path from 'node:path';
import { readFile } from '../../../lib/storage';

export const runtime = 'nodejs';

const TYPES: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.ico': 'image/x-icon', '.pdf': 'application/pdf' };

/** Public images uploaded through Admin → Website → Media. */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  if (parts.length !== 1 || !/^[\w.-]+$/.test(parts[0])) return new Response('Not found', { status: 404 });
  const ext = path.extname(parts[0]).toLowerCase();
  if (!TYPES[ext]) return new Response('Not found', { status: 404 });
  try {
    const data = await readFile(path.join('media', parts[0]));
    const headers: Record<string, string> = { 'content-type': TYPES[ext], 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' };
    if (ext === '.svg') headers['content-security-policy'] = "default-src 'none'; style-src 'unsafe-inline'";
    return new Response(new Uint8Array(data), { headers });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
