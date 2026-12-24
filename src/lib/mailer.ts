import nodemailer from 'nodemailer';
import { getSettings } from './cms';
import { publicSiteUrl } from './siteUrl';

/**
 * New-lead email alerts over SMTP. Configure with environment variables on the server (never in code):
 *   SMTP_HOST, SMTP_PORT (465 or 587), SMTP_USER, SMTP_PASS, optional SMTP_FROM,
 *   LEAD_NOTIFY_TO (comma-separated; defaults to the first site email).
 * If SMTP is not configured, leads are still saved and nothing is sent.
 */
const SOURCE_LABEL: Record<string, string> = {
  contact: 'Contact form', proposal: 'Proposal request', marketplace: 'Marketplace enquiry', academy: 'Academy enquiry',
  referral: 'Royalty Program application', pdf: 'Website Analyzer PDF download', review: 'Website Analyzer expert review', report: 'Website Analyzer report',
};

let transport: ReturnType<typeof nodemailer.createTransport> | null | undefined;
function getTransport() {
  if (transport !== undefined) return transport;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return (transport = null);
  const port = Number(SMTP_PORT || 465);
  transport = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 });
  return transport;
}

export const mailConfigured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

export interface LeadMail { name: string; email: string; phone?: string | null; website?: string | null; source?: string | null; message?: string | null; service?: string | null; page?: string | null }

/** Sends the alert in the background. Never throws and never delays the visitor. */
export function notifyLead(lead: LeadMail) {
  void (async () => {
    try {
      const t = getTransport();
      if (!t) return;
      const { site, seo } = await getSettings();
      const to = (process.env.LEAD_NOTIFY_TO || site.emails?.[0]?.email || '').split(',').map((s) => s.trim()).filter(Boolean);
      if (!to.length) return;
      const label = SOURCE_LABEL[lead.source || 'contact'] || 'Website enquiry';
      const base = publicSiteUrl();
      const rows: [string, string | null | undefined][] = [['Type', label], ['Name', lead.name], ['Email', lead.email], ['Phone', lead.phone], ['Website', lead.website], ['Interested in', lead.service], ['Page', lead.page], ['Message', lead.message]];
      const filled = rows.filter(([, v]) => v && String(v).trim());
      const text = filled.map(([k, v]) => `${k}: ${v}`).join('\n') + (base ? `\n\nView all leads: ${base}/admin/leads` : '');
      const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#121b45"><h2 style="margin:0 0 12px">New lead: ${esc(label)}</h2><table cellpadding="6" style="border-collapse:collapse">${filled.map(([k, v]) => `<tr><td style="color:#6b7393;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="white-space:pre-wrap">${esc(String(v))}</td></tr>`).join('')}</table>${base ? `<p style="margin-top:16px"><a href="${esc(base)}/admin/leads" style="background:#e1222b;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none">Open leads in admin</a></p>` : ''}</div>`;
      // "To" shows only the first LEAD_NOTIFY_TO address; the others get the email without appearing anywhere in it.
      // Note: the sending mailbox (SMTP_USER) always sees every recipient in its own Sent copy.
      const from = process.env.SMTP_FROM || `"${site.siteName} Website" <${process.env.SMTP_USER}>`;
      const self = to[0];
      await t.sendMail({
        from, to: self,
        // Delivery list goes only in the SMTP envelope, so no Bcc header is ever written into the message.
        envelope: { from: String(process.env.SMTP_USER), to: Array.from(new Set(to.map((a) => a.toLowerCase()))) },
        replyTo: lead.email, subject: `New lead: ${label} – ${lead.name}`, text, html,
      });
    } catch (err) {
      console.error('Lead email failed:', (err as Error).message);
    }
  })();
}
