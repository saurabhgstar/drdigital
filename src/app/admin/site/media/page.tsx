import { requireUser } from '../../../../lib/auth';
import MediaManager from '../../../../components/admin/MediaManager';

export const metadata = { title: 'Media library' };

export default async function Media() {
  await requireUser(['admin', 'staff']);
  return <MediaManager />;
}
