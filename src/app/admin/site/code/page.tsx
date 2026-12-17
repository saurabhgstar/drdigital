import { requireUser } from '../../../../lib/auth';
import { getSettings } from '../../../../lib/cms';
import CodeEditor from '../../../../components/admin/CodeEditor';

export const metadata = { title: 'Header & footer code' };

export default async function CodePage() {
  await requireUser(['admin']);
  const { code } = await getSettings();
  return <CodeEditor initial={code} />;
}
