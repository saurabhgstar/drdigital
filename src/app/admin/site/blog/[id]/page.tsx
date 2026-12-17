import { notFound } from 'next/navigation';
import { requireUser } from '../../../../../lib/auth';
import { getPostById, getSettings, listPosts } from '../../../../../lib/cms';
import PostEditor from '../../../../../components/admin/PostEditor';

export const metadata = { title: 'Edit post' };

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requireUser(['admin', 'staff']);
  const post = await getPostById((await params).id);
  if (!post) notFound();
  const { seo } = await getSettings();
  const categories = [...new Set((await listPosts({ includeDrafts: true })).map((p) => p.category).filter(Boolean) as string[])];
  return (
    <PostEditor key={post.id + post.updated_at} categories={categories} siteUrl={seo.siteUrl} titleTemplate={seo.titleTemplate}
      initial={{ id: post.id, title: post.title, slug: post.slug, excerpt: post.excerpt, category: post.category, cover: post.cover, body: post.body, author: post.author, published_at: post.published_at, status: post.status, featured: post.featured, seo: post.seo }} />
  );
}
