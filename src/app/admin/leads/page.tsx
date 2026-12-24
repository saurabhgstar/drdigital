import Link from 'next/link';
import { q } from '../../../lib/db';
import { requireUser } from '../../../lib/auth';
import { mailConfigured } from '../../../lib/mailer';

export const metadata = { title: 'Leads' };

export default async function Leads() {
  await requireUser(['admin', 'staff']);
  const leads = await q<any>('SELECT l.*, a.score FROM leads l LEFT JOIN analyses a ON a.id = l.analysis_id ORDER BY l.created_at DESC LIMIT 300');
  return (
    <>
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Leads</h1>
      <p className="muted" style={{ marginTop: 0 }}>Contact form enquiries, PDF report downloads and expert review requests from the website analyzer. Promise: reply within 24 hours.</p>
      <p className="small" style={{ marginTop: 0 }}>
        {mailConfigured()
          ? <span className="pill pass">Email alerts on: each new lead is emailed to {process.env.LEAD_NOTIFY_TO || 'the first site email'}</span>
          : <span className="pill info">Email alerts off: add SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and LEAD_NOTIFY_TO in Hostinger&apos;s Node.js environment variables to get an email for every new lead.</span>}
      </p>
      <div className="card scroll-x">
        <table className="t" style={{ minWidth: 900 }}>
          <thead><tr><th>Received</th><th>From</th><th>Name</th><th>Email</th><th>Phone</th><th>Website</th><th>Details</th><th></th></tr></thead>
          <tbody>
            {leads.map((l) => {
              const hours = (Date.now() - new Date(l.created_at).getTime()) / 36e5;
              return (
                <tr key={l.id}>
                  <td>{new Date(l.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}{hours > 20 && hours < 24 && <span className="pill warn" style={{ marginLeft: 6 }}>Due soon</span>}</td>
                  <td><span className={`pill ${['contact', 'proposal', 'marketplace', 'academy', 'referral'].includes(l.source) ? 'pass' : l.source === 'pdf' || l.source === 'review' ? 'warn' : 'info'}`}>{({ contact: 'Contact form', proposal: 'Proposal request', marketplace: 'Marketplace enquiry', academy: 'Academy enquiry', referral: 'Royalty Program application', pdf: 'PDF download', review: 'Expert review request' } as Record<string, string>)[l.source] || 'Website analyzer'}</span></td>
                  <td style={{ fontWeight: 600 }}>{l.name}</td>
                  <td><a href={`mailto:${l.email}`}>{l.email}</a></td>
                  <td>{l.phone ? <a href={`tel:${l.phone}`}>{l.phone}</a> : '–'}</td>
                  <td style={{ overflowWrap: 'anywhere' }}>{l.website ?? '–'}</td>
                  <td style={{ maxWidth: 320, whiteSpace: 'pre-line', fontSize: 13 }}>{l.service && <b>{l.service}<br /></b>}{l.message || (l.score != null ? `SEO score ${l.score}` : '–')}</td>
                  <td className="r">{l.analysis_id && <Link href={`/seo-analyzer/report/${l.analysis_id}`}>Report</Link>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {leads.length === 0 && <p className="muted">No leads yet.</p>}
      </div>
    </>
  );
}
