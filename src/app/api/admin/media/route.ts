import path from 'node:path';
import fs from 'node:fs/promises';
import { NextResponse } from 'next/server';
import { getUser, isTeam } from '../../../../lib/auth';
import { q, one, newId } from '../../../../lib/db';
import { deleteFile, storageRoot } from '../../../../lib/storage';

export const runtime = 'nodejs';
const MAX = 8 * 1024 * 1024;
const OK: Record<string, string> = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif', 'image/svg+xml': '.svg', 'image/avif': '.avif', 'image/x-icon': '.ico', 'image/vnd.microsoft.icon': '.ico' };

const root = storageRoot;
const url = (p: string) => '/media/' + path.basename(p);

export async function GET() {
  if (!isTeam(await getUser())) return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  const rows = await q<any>('SELECT id, path, name, alt, mime, size, created_at FROM media ORDER BY created_at DESC LIMIT 1000');
  return NextResponse.json(rows.map((r) => ({ ...r, url: url(r.path) })));
}

export async function POST(req: Request) {
  if (!isTeam(await getUser())) return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  const fd = await req.formData();
  const files = fd.getAll('file').filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return NextResponse.json({ error: 'No file received.' }, { status: 400 });
  const out = [];
  for (const f of files.slice(0, 20)) {
    const ext = OK[f.type];
    if (!ext) return NextResponse.json({ error: `${f.name}: only PNG, JPG, WEBP, GIF, SVG, AVIF or ICO images are allowed.` }, { status: 400 });
    if (f.size > MAX) return NextResponse.json({ error: `${f.name} is larger than 8 MB. Please compress it first.` }, { status: 400 });
    const buf = Buffer.from(await f.arrayBuffer());
    if (ext === '.svg' && /<script|on\w+\s*=|javascript:/i.test(buf.toString('utf8'))) return NextResponse.json({ error: `${f.name}: SVG contains scripts and was rejected.` }, { status: 400 });
    const base = f.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'image';
    const name = `${base}-${Date.now().toString(36)}${ext}`;
    const rel = path.join('media', name);
    await fs.mkdir(path.join(root(), 'media'), { recursive: true });
    await fs.writeFile(path.join(root(), rel), buf);
    const id = newId('m_');
    const alt = String(fd.get('alt') || '').slice(0, 200) || base.replace(/-/g, ' ');
    await q('INSERT INTO media (id, path, name, alt, mime, size) VALUES ($1,$2,$3,$4,$5,$6)', [id, rel, f.name.slice(0, 200), alt, f.type, f.size]);
    out.push({ id, url: url(rel), name: f.name, alt, mime: f.type, size: f.size });
  }
  return NextResponse.json(out);
}

export async function PATCH(req: Request) {
  if (!isTeam(await getUser())) return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  const { id, alt } = await req.json();
  await q('UPDATE media SET alt = $1 WHERE id = $2', [String(alt || '').slice(0, 200), String(id)]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!isTeam(await getUser())) return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  const id = new URL(req.url).searchParams.get('id') || '';
  const m = await one<any>('SELECT path FROM media WHERE id = $1', [id]);
  if (m) { await deleteFile(m.path); await q('DELETE FROM media WHERE id = $1', [id]); }
  return NextResponse.json({ ok: true });
}
