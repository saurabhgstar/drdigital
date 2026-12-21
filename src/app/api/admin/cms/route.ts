import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getUser, isTeam } from '../../../../lib/auth';
import { q, one, newId } from '../../../../lib/db';
import { getPageById, saveSetting, slugify } from '../../../../lib/cms';
import { SECTION_MAP } from '../../../../cms/schema';

export const runtime = 'nodejs';

const Seo = z.object({ title: z.string().max(200).optional(), description: z.string().max(400).optional(), ogImage: z.string().max(500).optional(), canonical: z.string().max(500).optional(), noindex: z.boolean().optional(), keywords: z.string().max(300).optional() }).partial();
const SectionZ = z.object({ id: z.string().max(40), type: z.string().max(40), data: z.record(z.string(), z.any()), hidden: z.boolean().optional() });

const PageZ = z.object({
  id: z.string().max(40), title: z.string().trim().min(1).max(150), slug: z.string().max(150), kind: z.enum(['page', 'service']), published: z.boolean(), sort: z.number().int().min(0).max(9999).default(0),
  seo: Seo, card: z.object({ title: z.string().max(120).optional(), text: z.string().max(300).optional(), tags: z.array(z.string().max(40)).max(8).optional(), icon: z.string().max(30).optional(), featured: z.boolean().optional() }).partial(),
  sections: z.array(SectionZ).max(60),
});
const PostZ = z.object({
  id: z.string().max(40), title: z.string().trim().min(1).max(200), slug: z.string().max(150), excerpt: z.string().max(400).nullable().optional(), category: z.string().max(60).nullable().optional(),
  cover: z.string().max(500).nullable().optional(), body: z.string().max(200_000), author: z.string().max(100).nullable().optional(), published_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['draft', 'published']), featured: z.boolean(), seo: Seo,
});

/** One endpoint for all CMS saves from the admin editors. */
export async function POST(req: Request) {
  const user = await getUser();
  if (!isTeam(user)) return NextResponse.json({ error: 'Please sign in again.' }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!body?.action) return NextResponse.json({ error: 'Bad request' }, { status: 400 });

  try {
    if (body.action === 'savePage') {
      const p = PageZ.parse(body.page);
      const slug = slugify(p.slug);
      if (slug === '' && !(await one('SELECT id FROM pages WHERE id = $1 AND slug = $2', [p.id, '']))) return NextResponse.json({ error: 'Please enter a page address (slug).' }, { status: 400 });
      if (/^(admin|dashboard|login|setup|api|media|blog\/|seo-analyzer|ai-website-checker)/.test(slug)) return NextResponse.json({ error: `The address "/${slug}" is reserved. Please choose another.` }, { status: 400 });
      const clash = await one<any>('SELECT id FROM pages WHERE slug = $1 AND id <> $2', [slug, p.id]);
      if (clash) return NextResponse.json({ error: `Another page already uses "/${slug}".` }, { status: 400 });
      const sections = p.sections.filter((s) => SECTION_MAP[s.type]);
      // Custom HTML can run scripts on the live site, so only admins may add or change it
      if (user!.role !== 'admin') {
        const before = await getPageById(p.id);
        const oldHtml = JSON.stringify((before?.sections || []).filter((s) => s.type === 'html').map((s) => s.data.code));
        const newHtml = JSON.stringify(sections.filter((s) => s.type === 'html').map((s) => s.data.code));
        if (oldHtml !== newHtml) return NextResponse.json({ error: 'Only admins can add or change Custom HTML sections.' }, { status: 403 });
      }
      const prev = await one<any>('SELECT slug FROM pages WHERE id = $1', [p.id]);
      await q('UPDATE pages SET title=$1, slug=$2, kind=$3, published=$4, sort=$5, seo=$6, card=$7, sections=$8, updated_at=now() WHERE id=$9', [p.title, slug, p.kind, p.published, p.sort, JSON.stringify(p.seo), JSON.stringify(p.card), JSON.stringify(sections), p.id]);
      // Changing a page address automatically keeps the old address working (301 redirect) — protects SEO
      if (prev && prev.slug !== slug && prev.slug !== '') {
        await q('INSERT INTO redirects (id, from_path, to_path, code) VALUES ($1,$2,$3,301) ON CONFLICT (from_path) DO UPDATE SET to_path = EXCLUDED.to_path', [newId('rd_'), '/' + prev.slug, '/' + slug]);
        await q('DELETE FROM redirects WHERE from_path = $1', ['/' + slug]);
      }
      revalidatePath('/', 'layout');
      return NextResponse.json({ ok: true, slug });
    }

    if (body.action === 'savePost') {
      const p = PostZ.parse(body.post);
      const slug = slugify(p.slug.replace(/\//g, '-')) || slugify(p.title);
      const clash = await one<any>('SELECT id FROM posts WHERE slug = $1 AND id <> $2', [slug, p.id]);
      if (clash) return NextResponse.json({ error: `Another post already uses "${slug}".` }, { status: 400 });
      const prev = await one<any>('SELECT slug FROM posts WHERE id = $1', [p.id]);
      if (p.featured) await q('UPDATE posts SET featured = false WHERE id <> $1', [p.id]);
      await q('UPDATE posts SET title=$1, slug=$2, excerpt=$3, category=$4, cover=$5, body=$6, author=$7, published_at=$8, status=$9, featured=$10, seo=$11, updated_at=now() WHERE id=$12',
        [p.title, slug, p.excerpt || null, p.category || null, p.cover || null, p.body, p.author || null, p.published_at, p.status, p.featured, JSON.stringify(p.seo), p.id]);
      if (prev && prev.slug !== slug) await q('INSERT INTO redirects (id, from_path, to_path, code) VALUES ($1,$2,$3,301) ON CONFLICT (from_path) DO UPDATE SET to_path = EXCLUDED.to_path', [newId('rd_'), `/blog/${prev.slug}`, `/blog/${slug}`]);
      revalidatePath('/', 'layout');
      return NextResponse.json({ ok: true, slug });
    }

    if (body.action === 'saveSettings') {
      const key = body.key as 'site' | 'seo' | 'code';
      if (!['site', 'seo', 'code'].includes(key)) return NextResponse.json({ error: 'Bad key' }, { status: 400 });
      if (key === 'code' && user!.role !== 'admin') return NextResponse.json({ error: 'Only admins can change tracking codes.' }, { status: 403 });
      const value = body.value;
      if (!value || typeof value !== 'object' || JSON.stringify(value).length > 300_000) return NextResponse.json({ error: 'Invalid settings' }, { status: 400 });
      if (key === 'seo' && value.siteUrl && !/^https?:\/\/[^\s/]+/.test(value.siteUrl)) return NextResponse.json({ error: 'Website address must start with https://' }, { status: 400 });
      await saveSetting(key, value);
      revalidatePath('/', 'layout');
      return NextResponse.json({ ok: true });
    }
  } catch (e: any) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: 'Please check the fields: ' + e.issues.slice(0, 3).map((i) => `${i.path.join('.')} ${i.message}`).join('; ') }, { status: 400 });
    throw e;
  }
  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
