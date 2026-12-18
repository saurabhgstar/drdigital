'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Visitors share their details before the PDF downloads; the team and the report's own client skip this.
 * mode "review" asks for the same details for a free expert review instead of a download.
 */
export default function PdfButton({ id, unlocked, autoOpen = false, label = 'Download PDF', className = 'btn btn-dark', mode = 'pdf' }: { id: string; unlocked: boolean; autoOpen?: boolean; label?: string; className?: string; mode?: 'pdf' | 'review' }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  const pdfUrl = `/api/analyses/${id}/pdf`;

  useEffect(() => { if (autoOpen && !unlocked && mode === 'pdf') setOpen(true); }, [autoOpen, unlocked, mode]);
  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  if (unlocked && mode === 'pdf') return <a className={className} href={pdfUrl}>{label}</a>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr('');
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const res = await fetch(`/api/analyses/${id}/unlock`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'), company: fd.get('company'), review: fd.get('review') === 'on' || mode === 'review', source: mode }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Please check your details and try again.');
      setDone(true);
      if (mode === 'pdf') { window.location.href = pdfUrl; setTimeout(() => window.location.reload(), 2500); }
    } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      <dialog ref={dlg} className="lead-dialog" onClose={() => setOpen(false)} aria-labelledby={`lead-title-${mode}`}>
        <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
            <div>
              <h2 id={`lead-title-${mode}`} style={{ fontSize: 22 }}>{mode === 'pdf' ? 'Get your PDF report' : 'Get a free expert review'}</h2>
              <p className="muted small" style={{ margin: '6px 0 0', lineHeight: 1.55 }}>
                {mode === 'pdf' ? 'Tell us where to reach you and your branded PDF report downloads straight away.' : 'A certified strategist will review this report and send you a fix plan within 24 hours. Free, no obligation.'}
              </p>
            </div>
            <button type="button" className="ibtn" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
          </div>
          {done && mode === 'review' ? (
            <p className="ok-box" role="status">✓ Thank you! Your detailed analysis and fix plan will reach your inbox within 24 hours.</p>
          ) : (
            <>
              <label className="field">Full name<input className="input" name="name" required maxLength={80} autoComplete="name" /></label>
              <label className="field">Work email<input className="input" type="email" name="email" required maxLength={120} autoComplete="email" /></label>
              <label className="field">Phone / WhatsApp<input className="input" type="tel" name="phone" required minLength={7} maxLength={30} autoComplete="tel" placeholder="+91 98xxx xxxxx" /></label>
              <label className="field">Company (optional)<input className="input" name="company" maxLength={100} autoComplete="organization" /></label>
              {mode === 'pdf' && (
                <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.45 }}>
                  <input type="checkbox" name="review" defaultChecked style={{ width: 18, height: 18, marginTop: 2 }} />
                  <span>Also send me a free fix plan from a strategist within 24 hours</span>
                </label>
              )}
              {err && <p className="error-box" role="alert" style={{ margin: 0 }}>{err}</p>}
              {done && mode === 'pdf' && <p className="ok-box" role="status" style={{ margin: 0 }}>✓ Thanks! Your PDF is downloading.</p>}
              <button className="btn btn-red" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'pdf' ? 'Download my PDF report' : 'Send me the review'}</button>
              <p className="muted" style={{ fontSize: 12, margin: 0 }}>We only use your details to send this report and follow up about it. No spam.</p>
            </>
          )}
        </form>
      </dialog>
    </>
  );
}
