'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import Papa from 'papaparse';
import { z } from 'zod';
import { q, one, newId } from '../../lib/db';
import { hashPassword, requireUser } from '../../lib/auth';
import { saveFile, deleteFile } from '../../lib/storage';
import { ATTACH_TYPES, METRICS, monthLabel } from '../../lib/portal';

const team = () => requireUser(['admin', 'staff']);
const back: (path: string, msg: string, kind?: 'ok' | 'err') => never = (path, msg, kind = 'ok') => redirect(`${path}${path.includes('?') ? '&' : '?'}${kind}=${encodeURIComponent(msg)}`);

const Email = z.string().trim().toLowerCase().email().max(120);
const Password = z.string().min(8, 'Password must be at least 8 characters').max(100);

export async function createClient(fd: FormData) {
  await team();
  const name = String(fd.get('name') || '').trim().slice(0, 100);
  let website = String(fd.get('website') || '').trim().slice(0, 200);
  if (!name || !website) back('/admin', 'Name and website are required.', 'err');
  if (!/^https?:\/\//.test(website)) website = 'https://' + website;
  const id = newId('c_');
  await q('INSERT INTO clients (id, name, website) VALUES ($1,$2,$3)', [id, name, website]);
  const email = String(fd.get('email') || '').trim();
  if (email) {
    const e = Email.safeParse(email);
    const p = Password.safeParse(String(fd.get('password') || ''));
    if (!e.success || !p.success) back(`/admin/clients/${id}`, 'Client created, but the login was not: check email and password (8+ characters).', 'err');
    if (await one('SELECT id FROM users WHERE email = $1', [e.data])) back(`/admin/clients/${id}`, 'Client created, but that login email is already in use.', 'err');
    await q('INSERT INTO users (id, email, name, password_hash, role, client_id) VALUES ($1,$2,$3,$4,$5,$6)', [newId('u_'), e.data, String(fd.get('contact') || name).slice(0, 80), await hashPassword(p.data!), 'client', id]);
  }
  redirect(`/admin/clients/${id}?ok=${encodeURIComponent('Client created.')}`);
}

export async function addUser(fd: FormData) {
  const me = await team();
  const role = String(fd.get('role') || 'client');
  const clientId = String(fd.get('clientId') || '') || null;
  const path = clientId ? `/admin/clients/${clientId}` : '/admin/team';
  if (role !== 'client' && me.role !== 'admin') back(path, 'Only admins can add team members.', 'err');
  if (!['admin', 'staff', 'client'].includes(role)) back(path, 'Invalid role.', 'err');
  const e = Email.safeParse(fd.get('email'));
  const p = Password.safeParse(fd.get('password'));
  const name = String(fd.get('name') || '').trim().slice(0, 80);
  if (!e.success || !p.success || !name) back(path, 'Enter a name, a valid email and a password of 8+ characters.', 'err');
  if (await one('SELECT id FROM users WHERE email = $1', [e.data])) back(path, 'That email already has an account.', 'err');
  await q('INSERT INTO users (id, email, name, password_hash, role, client_id) VALUES ($1,$2,$3,$4,$5,$6)', [newId('u_'), e.data, name, await hashPassword(p.data!), role, role === 'client' ? clientId : null]);
  back(path, `Login created for ${e.data}. Share the password securely.`);
}

export async function deleteUser(fd: FormData) {
  const me = await team();
  const id = String(fd.get('id'));
  const path = String(fd.get('back') || '/admin');
  const u = await one<any>('SELECT role FROM users WHERE id = $1', [id]);
  if (!u || id === me.id) back(path, 'That account cannot be removed.', 'err');
  if (u.role !== 'client' && me.role !== 'admin') back(path, 'Only admins can remove team members.', 'err');
  await q('DELETE FROM users WHERE id = $1', [id]);
  back(path, 'Login removed.');
}

export async function uploadReport(fd: FormData) {
  const me = await team();
  const clientId = String(fd.get('clientId') || '');
  const path = `/admin/clients/${clientId}`;
  if (!(await one('SELECT id FROM clients WHERE id = $1', [clientId]))) back('/admin', 'Unknown client.', 'err');
  const month = String(fd.get('month') || '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) back(path, 'Choose the report month.', 'err');

  const metrics: Record<string, number> = {};
  for (const m of METRICS) {
    const raw = String(fd.get(m.key) ?? '').replace(/,/g, '').trim();
    if (raw === '') continue;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) back(path, `"${m.label}" must be a number.`, 'err');
    metrics[m.key] = n;
  }

  let pdfPath: string | null = null;
  let pdfName: string | null = null;
  const pdf = fd.get('pdf');
  if (pdf instanceof File && pdf.size > 0) {
    if (pdf.size > 25 * 1024 * 1024) back(path, 'The PDF is larger than 25 MB.', 'err');
    const buf = Buffer.from(await pdf.arrayBuffer());
    if (buf.subarray(0, 5).toString() !== '%PDF-') back(path, 'That file is not a PDF.', 'err');
    pdfPath = await saveFile(clientId, pdf.name || `${month}.pdf`, buf);
    pdfName = pdf.name || `${month}.pdf`;
  }

  const rows: { keyword: string; position: number | null; volume: number | null; url: string | null }[] = [];
  const csv = fd.get('rankings');
  if (csv instanceof File && csv.size > 0) {
    if (csv.size > 5 * 1024 * 1024) back(path, 'The rankings CSV is larger than 5 MB.', 'err');
    const parsed = Papa.parse<Record<string, string>>(await csv.text(), { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim().toLowerCase().replace(/[\s-]+/g, '_') });
    for (const r of parsed.data.slice(0, 5000)) {
      const keyword = (r.keyword || r.keywords || r.query || '').trim();
      if (!keyword) continue;
      const pos = parseInt(r.position || r.rank || r.current_position || '', 10);
      const vol = parseInt((r.search_volume || r.volume || '').replace(/,/g, ''), 10);
      rows.push({ keyword: keyword.slice(0, 200), position: Number.isFinite(pos) && pos > 0 ? pos : null, volume: Number.isFinite(vol) ? vol : null, url: (r.url || r.ranking_url || '').trim().slice(0, 500) || null });
    }
    if (!rows.length) back(path, 'No rows found in the CSV. Columns needed: keyword, position, search_volume, url.', 'err');
  }

  // Extra files: spreadsheets, documents, presentations and images
  const extra = fd.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
  if (extra.length > 10) back(path, 'Attach up to 10 files at a time.', 'err');
  const attachments: { name: string; mime: string; size: number; buf: Buffer }[] = [];
  for (const f of extra) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    const mime = ATTACH_TYPES[ext];
    if (!mime) back(path, `"${f.name}" is not an allowed file type. Use PDF, Excel, CSV, Word, PowerPoint, images or ZIP.`, 'err');
    if (f.size > 25 * 1024 * 1024) back(path, `"${f.name}" is larger than 25 MB.`, 'err');
    attachments.push({ name: f.name.slice(-120), mime, size: f.size, buf: Buffer.from(await f.arrayBuffer()) });
  }

  const highlights = String(fd.get('highlights') || '').trim().slice(0, 3000) || null;
  const title = String(fd.get('title') || '').trim().slice(0, 120) || `${monthLabel(month)} report`;
  const existing = await one<any>('SELECT id, pdf_path FROM monthly_reports WHERE client_id = $1 AND month = $2', [clientId, month]);
  let id: string;
  if (existing) {
    id = existing.id;
    if (pdfPath && existing.pdf_path) await deleteFile(existing.pdf_path);
    await q(
      `UPDATE monthly_reports SET title=$1, highlights=COALESCE($2, highlights), metrics = metrics || $3::jsonb, pdf_path=COALESCE($4, pdf_path), pdf_name=COALESCE($5, pdf_name), uploaded_by=$6, created_at=now() WHERE id=$7`,
      [title, highlights, JSON.stringify(metrics), pdfPath, pdfName, me.id, id]
    );
  } else {
    id = newId('r_');
    await q('INSERT INTO monthly_reports (id, client_id, month, title, pdf_path, pdf_name, highlights, metrics, uploaded_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)', [id, clientId, month, title, pdfPath, pdfName, highlights, JSON.stringify(metrics), me.id]);
  }
  for (const a of attachments) {
    const p = await saveFile(clientId, a.name, a.buf);
    await q('INSERT INTO report_files (id, report_id, path, name, mime, size) VALUES ($1,$2,$3,$4,$5,$6)', [newId('f_'), id, p, a.name, a.mime, a.size]);
  }
  if (rows.length) {
    await q('DELETE FROM rankings WHERE report_id = $1', [id]);
    for (let i = 0; i < rows.length; i += 200) {
      const chunk = rows.slice(i, i + 200);
      const values = chunk.map((_, j) => `($1, $${j * 4 + 2}, $${j * 4 + 3}, $${j * 4 + 4}, $${j * 4 + 5})`).join(',');
      await q(`INSERT INTO rankings (report_id, keyword, position, search_volume, url) VALUES ${values}`, [id, ...chunk.flatMap((r) => [r.keyword, r.position, r.volume, r.url])]);
    }
  }
  revalidatePath('/dashboard');
  const bits = [rows.length && `${rows.length} keyword rankings`, attachments.length && `${attachments.length} file${attachments.length > 1 ? 's' : ''}`].filter(Boolean).join(' and ');
  back(path, `${monthLabel(month)} report ${existing ? 'updated' : 'published'}${bits ? ` with ${bits}` : ''}. The client can see it now.`);
}

export async function deleteReport(fd: FormData) {
  await team();
  const id = String(fd.get('id'));
  const r = await one<any>('SELECT client_id, pdf_path FROM monthly_reports WHERE id = $1', [id]);
  if (!r) back('/admin', 'Report not found.', 'err');
  if (r.pdf_path) await deleteFile(r.pdf_path);
  for (const f of await q<any>('SELECT path FROM report_files WHERE report_id = $1', [id])) await deleteFile(f.path);
  await q('DELETE FROM monthly_reports WHERE id = $1', [id]);
  back(`/admin/clients/${r.client_id}`, 'Report deleted.');
}

export async function deleteClient(fd: FormData) {
  const me = await team();
  if (me.role !== 'admin') back('/admin', 'Only admins can delete clients.', 'err');
  const id = String(fd.get('id'));
  const reports = await q<any>('SELECT pdf_path FROM monthly_reports WHERE client_id = $1', [id]);
  for (const r of reports) if (r.pdf_path) await deleteFile(r.pdf_path);
  for (const f of await q<any>('SELECT path FROM report_files WHERE report_id IN (SELECT id FROM monthly_reports WHERE client_id = $1)', [id])) await deleteFile(f.path);
  await q('DELETE FROM clients WHERE id = $1', [id]);
  back('/admin', 'Client deleted.');
}

export async function deleteReportFile(fd: FormData) {
  await team();
  const f = await one<any>('SELECT f.path, r.client_id FROM report_files f JOIN monthly_reports r ON r.id = f.report_id WHERE f.id = $1', [String(fd.get('id'))]);
  if (!f) back('/admin', 'File not found.', 'err');
  await deleteFile(f.path);
  await q('DELETE FROM report_files WHERE id = $1', [String(fd.get('id'))]);
  back(`/admin/clients/${f.client_id}`, 'File removed.');
}

/** Delete every ticked lead (checkboxes "ids"). Admins only; cannot be undone. */
export async function deleteLeads(fd: FormData) {
  await requireUser(['admin']);
  const ids = fd.getAll('ids').map((v) => String(v || '').trim()).filter((v) => /^[\w-]{1,80}$/.test(v));
  const unique = Array.from(new Set(ids));
  if (!unique.length) back('/admin/leads', 'Tick at least one lead to delete.', 'err');
  await q('DELETE FROM leads WHERE id = ANY($1::text[])', [unique]);
  revalidatePath('/admin/leads');
  back('/admin/leads', unique.length === 1 ? 'Lead deleted.' : `${unique.length} leads deleted.`);
}

/** Delete a single lead from its row's own button, whatever else is ticked. Admins only. */
export async function deleteLead(id: string) {
  await requireUser(['admin']);
  if (!/^[\w-]{1,80}$/.test(id)) back('/admin/leads', 'Lead not found.', 'err');
  await q('DELETE FROM leads WHERE id = $1', [id]);
  revalidatePath('/admin/leads');
  back('/admin/leads', 'Lead deleted.');
}
