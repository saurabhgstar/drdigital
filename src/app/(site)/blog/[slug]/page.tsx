/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { absUrl, findRedirect, getPost, getSettings, listPosts } from '../../../../lib/cms';
import { renderMarkdown, readingTime } from '../../../../lib/markdown';
import { getUser, isTeam } from '../../../../lib/auth';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const { seo: def } = await getSettings();
  const title = post.seo.title || post.title;
  const description = post.seo.description || post.excerpt || def.defaultDescription;
  const url = absUrl(def.siteUrl, post.seo.canonical || `/blog/${slug}`);
  const image = absUrl(def.siteUrl, post.seo.ogImage || post.cover || def.defaultOgImage);
  return {
    title, description, keywords: post.seo.keywords || undefined,
    alternates: { canonical: url },
    robots: post.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, type: 'article', publishedTime: post.published_at, images: image ? [{ url: image }] : undefined },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : undefined },
  };
}

export default async function BlogPost({ params, searchParams }: Props) {
  const { slug } = await params;
  const user = (await searchParams).preview ? await getUser() : null;
  const post = await getPost(slug, isTeam(user));
  if (!post) {
    const r = await findRedirect(`/blog/${slug}`);
    if (r) permanentRedirect(r.to_path);
    notFound();
  }
  const { seo, site } = await getSettings();
  const more = (await listPosts({ limit: 4 })).filter((p) => p.id !== post.id).slice(0, 3);
  const date = new Date(post.published_at).toLocaleDateString('en-US', { dateStyle: 'medium' });
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.excerpt, datePublished: post.published_at, dateModified: post.updated_at,
    author: { '@type': 'Organization', name: post.author || site.siteName }, publisher: { '@type': 'Organization', name: site.siteName, logo: { '@type': 'ImageObject', url: absUrl(seo.siteUrl, site.logo) } },
    image: post.cover ? absUrl(seo.siteUrl, post.cover) : undefined, mainEntityOfPage: absUrl(seo.siteUrl, `/blog/${post.slug}`),
  };
  return (
    <>
      {post.status !== 'published' && <div style={{ background: '#fdf1dc', color: '#9a5b00', textAlign: 'center', padding: 10, fontWeight: 600 }}>Draft preview: this post is not published yet.</div>}
      <section className="bg-light" style={{ padding: '64px 0 52px' }}>
        <div className="container" style={{ maxWidth: 840 }}>
          <div className="small muted"><Link href="/blog" className="muted">Blog</Link> / <b style={{ color: 'var(--ink)' }}>{post.category}</b></div>
          <h1 className="h1" style={{ fontSize: 'clamp(32px,4.5vw,50px)' }}>{post.title}</h1>
          {post.excerpt && <p className="lead" style={{ fontSize: 20 }}>{post.excerpt}</p>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 26 }}>
            <span style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--blue)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>DA</span>
            <div><b>{post.author || site.siteName}</b><div className="small muted">{date} · {readingTime(post.body)} min read</div></div>
          </div>
        </div>
      </section>
      {post.cover && <div className="container" style={{ maxWidth: 1040, marginTop: 32 }}><img src={post.cover} alt={post.title} style={{ width: '100%', borderRadius: 24, display: 'block' }} /></div>}
      <article className="container prose" style={{ maxWidth: 780, padding: '44px 24px 24px' }} dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }} />
      <div className="container" style={{ maxWidth: 780, paddingBottom: 40 }}>
        <div style={{ background: 'var(--ink)', color: '#fff', borderRadius: 24, padding: 34 }}>
          <b style={{ font: '800 24px var(--head)' }}>Is your website ready for Google and AI search?</b>
          <p style={{ color: '#b6bfdc', margin: '10px 0 0' }}>Run our free SEO Analyzer and get a detailed analysis report within 24 hours.</p>
          <Link href="/seo-analyzer" className="btn btn-red btn-lg" style={{ marginTop: 20 }}>Check my website free →</Link>
        </div>
      </div>
      {more.length > 0 && (
        <section className="container" style={{ maxWidth: 1040, padding: '24px 24px 88px' }}>
          <h2 style={{ fontSize: 26 }}>Keep reading</h2>
          <div className="cards c3" style={{ marginTop: 20 }}>
            {more.map((p) => <Link key={p.id} href={`/blog/${p.slug}`} className="scard card-link"><span className="small" style={{ fontWeight: 700, color: 'var(--red)', textTransform: 'uppercase' }}>{p.category}</span><b style={{ font: '700 19px/1.3 var(--head)' }}>{p.title}</b></Link>)}
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </>
  );
}
