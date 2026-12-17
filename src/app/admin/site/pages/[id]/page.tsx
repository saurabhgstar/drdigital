import { notFound } from 'next/navigation';
import { requireUser } from '../../../../../lib/auth';
import { getPageById, getSettings } from '../../../../../lib/cms';
import PageEditor from '../../../../../components/admin/PageEditor';

export const metadata = { title: 'Edit page' };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser(['admin', 'staff']);
  const page = await getPageById((await params).id);
  if (!page) notFound();
  const { seo } = await getSettings();
  return (
    <PageEditor
      key={page.id + page.updated_at}
      initial={{ id: page.id, title: page.title, slug: page.slug, kind: page.kind, published: page.published, sort: page.sort, seo: page.seo, card: page.card, sections: page.sections }}
      isAdmin={me.role === 'admin'} siteUrl={seo.siteUrl} titleTemplate={seo.titleTemplate} defaultDesc={seo.defaultDescription}
    />
  );
}
