'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q, one, newId } from '../../../lib/db';
import { requireUser } from '../../../lib/auth';
import { getPage, slugify } from '../../../lib/cms';
import { SECTION_MAP } from '../../../cms/schema';

const back: (path: string, msg: string, kind?: 'ok' | 'err') => never = (path, msg, kind = 'ok') => redirect(`${path}?${kind}=${encodeURIComponent(msg)}`);
const sid = () => 's' + Math.random().toString(36).slice(2, 10);

export async function createPage(fd: FormData) {
  await requireUser(['admin', 'staff']);
  const title = String(fd.get('title') || '').trim().slice(0, 150);
  const kind = fd.get('kind') === 'service' ? 'service' : 'page';
  const template = String(fd.get('template') || 'blank');
  if (!title) back('/admin/site', 'Please enter a page name.', 'err');
  let slug = slugify(String(fd.get('slug') || '') || (kind === 'service' ? `services/${title}` : title));
  if (!slug || /^(admin|dashboard|login|setup|api|media|blog\/|seo-analyzer|ai-website-checker)/.test(slug)) back('/admin/site', 'Please choose a different page address.', 'err');
  if (await one('SELECT id FROM pages WHERE slug = $1', [slug])) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  let sections: any[] = [];
  if (template === 'service') {
    const src = await one<any>("SELECT sections FROM pages WHERE kind = 'service' ORDER BY sort LIMIT 1");
    const base = src ? (typeof src.sections === 'string' ? JSON.parse(src.sections) : src.sections) : [];
    sections = base.map((s: any) => ({ ...s, id: sid() }));
    const hero = sections.find((s) => s.type === 'hero');
    if (hero) hero.data = { ...hero.data, heading: title, eyebrow: title };
  } else if (template === 'basic') {
    sections = [
      { id: sid(), type: 'hero', data: { ...structuredClone(SECTION_MAP.hero.defaults), heading: title, text: '' } },
      { id: sid(), type: 'richText', data: { ...structuredClone(SECTION_MAP.richText.defaults), body: 'Write your content here.' } },
      { id: sid(), type: 'cta', data: structuredClone(SECTION_MAP.cta.defaults) },
    ];
  }
  const id = newId('p_');
  await q('INSERT INTO pages (id, slug, kind, title, sections, seo, card, published, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,false,$8)',
    [id, slug, kind, title, JSON.stringify(sections), JSON.stringify({}), JSON.stringify(kind === 'service' ? { title, text: '', tags: [], icon: 'check' } : {}), 100]);
  redirect(`/admin/site/pages/${id}`);
}

export async function deletePage(fd: FormData) {
  const me = await requireUser(['admin', 'staff']);
  const id = String(fd.get('id'));
  const p = await one<any>('SELECT slug FROM pages WHERE id = $1', [id]);
  if (!p) back('/admin/site', 'Page not found.', 'err');
  if (p.slug === '') back('/admin/site', 'The home page cannot be deleted.', 'err');
  if (me.role !== 'admin') back('/admin/site', 'Only admins can delete pages. You can unpublish it instead.', 'err');
  await q('DELETE FROM pages WHERE id = $1', [id]);
  const to = String(fd.get('redirectTo') || '').trim();
  if (to) await q('INSERT INTO redirects (id, from_path, to_path, code) VALUES ($1,$2,$3,301) ON CONFLICT (from_path) DO UPDATE SET to_path = EXCLUDED.to_path', [newId('rd_'), '/' + p.slug, to.startsWith('/') || /^https?:/.test(to) ? to : '/' + to]);
  revalidatePath('/', 'layout');
  back('/admin/site', `Page /${p.slug} deleted${to ? ` and redirected to ${to}` : ''}.`);
}

export async function createPost(fd: FormData) {
  const me = await requireUser(['admin', 'staff']);
  const title = String(fd.get('title') || '').trim().slice(0, 200) || 'New post';
  let slug = slugify(title).replace(/\//g, '-') || 'post';
  if (await one('SELECT id FROM posts WHERE slug = $1', [slug])) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const id = newId('b_');
  await q("INSERT INTO posts (id, slug, title, body, author, status, seo) VALUES ($1,$2,$3,$4,$5,'draft','{}'::jsonb)", [id, slug, title, 'Start writing here.\n\n## A section heading\n\nYour text.', me.name]);
  redirect(`/admin/site/blog/${id}`);
}

export async function deletePost(fd: FormData) {
  await requireUser(['admin', 'staff']);
  const id = String(fd.get('id'));
  await q('DELETE FROM posts WHERE id = $1', [id]);
  revalidatePath('/', 'layout');
  back('/admin/site/blog', 'Post deleted.');
}

export async function addRedirect(fd: FormData) {
  await requireUser(['admin', 'staff']);
  let from = String(fd.get('from') || '').trim();
  let to = String(fd.get('to') || '').trim();
  try { if (/^https?:\/\//.test(from)) from = new URL(from).pathname; } catch { /* keep */ }
  if (!from.startsWith('/')) from = '/' + from;
  from = from.replace(/\/+$/, '') || '/';
  if (!to) back('/admin/site/redirects', 'Enter where the old address should go.', 'err');
  if (!to.startsWith('/') && !/^https?:\/\//.test(to)) to = '/' + to;
  if (from === '/' || from === to) back('/admin/site/redirects', 'That redirect would loop. Check the addresses.', 'err');
  if (await getPage(from.slice(1))) back('/admin/site/redirects', `A live page already uses ${from}. Change or delete that page first.`, 'err');
  const code = fd.get('code') === '302' ? 302 : 301;
  await q('INSERT INTO redirects (id, from_path, to_path, code) VALUES ($1,$2,$3,$4) ON CONFLICT (from_path) DO UPDATE SET to_path = EXCLUDED.to_path, code = EXCLUDED.code', [newId('rd_'), from.toLowerCase(), to, code]);
  back('/admin/site/redirects', `Redirect saved: ${from} → ${to}`);
}

export async function deleteRedirect(fd: FormData) {
  await requireUser(['admin', 'staff']);
  await q('DELETE FROM redirects WHERE id = $1', [String(fd.get('id'))]);
  back('/admin/site/redirects', 'Redirect removed.');
}
