import Link from 'next/link';
import { q } from '../../../lib/db';
import { requireUser } from '../../../lib/auth';
import Flash from '../../../components/Flash';
import ReportUploadForm from '../../../components/ReportUploadForm';

export const metadata = { title: 'Upload report' };

export default async function UploadPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireUser(['admin', 'staff']);
  const sp = await searchParams;
  const clients = await q<any>('SELECT id, name FROM clients ORDER BY name');
  return (
    <>
      <h1 style={{ fontSize: 28 }}>Upload a client report</h1>
      <p className="muted" style={{ marginTop: 6, maxWidth: 760, lineHeight: 1.6 }}>
        Pick the client, add this month&apos;s files and key numbers, and publish. The client sees the report, charts and month-on-month comparison on their dashboard straight away.
      </p>
      <Flash ok={sp.ok} err={sp.err} />
      {clients.length === 0 ? (
        <div className="card" style={{ maxWidth: 640 }}>
          <b>Add a client first</b>
          <p className="muted" style={{ lineHeight: 1.6 }}>Reports belong to a client account. Create the client (and their login) on the Clients page, then come back here.</p>
          <Link className="btn btn-red" href="/admin">Add a client</Link>
        </div>
      ) : (
        <div style={{ maxWidth: 860 }}><ReportUploadForm clients={clients} /></div>
      )}
    </>
  );
}
