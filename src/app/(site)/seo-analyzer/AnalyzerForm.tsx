'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const STEPS = ['Fetching your page', 'Checking robots.txt and sitemap', 'Running on-page checks', 'Testing internal links', 'Getting Google PageSpeed data', 'Getting backlinks and keywords', 'Building your report'];

const AI_STEPS = ['Fetching your homepage', 'Checking technical SEO', 'Measuring speed and Core Web Vitals', 'Testing the mobile experience', 'Checking AI search readiness', 'Writing your recommendations'];

async function readJson(res: Response): Promise<any> {
  const text = await res.text();
  try { return JSON.parse(text); } catch { throw new Error('The server is busy right now. Please try again in a minute.'); }
}

/** simple: one website box only (AI Website Checker). reportPath: where the finished report opens. */
export default function AnalyzerForm({ locations, simple = false, reportPath = '/seo-analyzer/report', buttonText = 'Analyze' }: { locations: { id: string; name: string }[]; simple?: boolean; reportPath?: string; buttonText?: string }) {
  const steps = simple ? AI_STEPS : STEPS;
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('US');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 9000);
    return () => clearInterval(t);
  }, [busy, steps.length]);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search).get('url');
    if (u && u.trim()) { setUrl(u.trim().slice(0, 300)); run(u.trim().slice(0, 300)); window.history.replaceState(null, '', window.location.pathname); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    run(url);
  }

  async function run(url: string) {
    setError('');
    if (!url.trim()) return setError('Please enter a website address, for example yourwebsite.com');
    setBusy(true);
    setStep(0);
    try {
      const res = await fetch('/api/analyze', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url, keyword, location }) });
      const data = await readJson(res);
      if (!res.ok || !data.job) throw new Error(data.error || 'Something went wrong. Please try again.');
      // Poll until the background analysis finishes (up to 4 minutes)
      for (let i = 0; i < 120; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        let st: any;
        try { st = await readJson(await fetch(`/api/analyze?job=${encodeURIComponent(data.job)}`, { cache: 'no-store' })); } catch { continue; }
        if (st.status === 'done' && st.id) return router.push(`${reportPath}/${st.id}`);
        if (st.status === 'error') throw new Error(st.error || 'We could not analyze that website.');
      }
      throw new Error('This is taking longer than usual. Please try again in a minute.');
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (busy) {
    return (
      <div className="card" style={{ maxWidth: 560, margin: '32px auto 0', textAlign: 'left', color: 'var(--ink)' }} role="status" aria-live="polite">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="spin" style={{ width: 22, height: 22, borderRadius: '50%', border: '3px solid #e9edf9', borderTopColor: 'var(--blue)' }} />
          <b>Analyzing {url.replace(/^https?:\/\//, '')}</b>
        </div>
        <div style={{ height: 8, background: '#e9edf9', borderRadius: 999, marginTop: 18, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${Math.round(((step + 1) / steps.length) * 100)}%`, background: 'var(--blue)', transition: 'width .5s' }} />
        </div>
        <p className="muted small" style={{ margin: '12px 0 0' }}>{steps[step]}… This usually takes about a minute.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ margin: '32px auto 0', maxWidth: 860, background: '#fff', borderRadius: 18, padding: 10, display: 'flex', flexWrap: 'wrap', gap: 10, textAlign: 'left' }}>
      <label className="field" style={{ flex: '2 1 260px', color: 'var(--muted)', padding: '4px 8px' }}>{simple ? 'Your website address' : 'Website'}
        <input className="input" style={{ border: 0, padding: '4px 0', fontSize: 17 }} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourwebsite.com" inputMode="url" autoComplete="url" />
      </label>
      {!simple && <>
      <label className="field" style={{ flex: '1 1 180px', color: 'var(--muted)', padding: '4px 8px', borderLeft: '1px solid var(--line)' }}>Main keyword (optional)
        <input className="input" style={{ border: 0, padding: '4px 0' }} value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="e.g. dentist in Noida" maxLength={80} />
      </label>
      <label className="field" style={{ flex: '1 1 150px', color: 'var(--muted)', padding: '4px 8px', borderLeft: '1px solid var(--line)' }}>Market
        <select className="input" style={{ border: 0, padding: '4px 0' }} value={location} onChange={(e) => setLocation(e.target.value)}>
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      </>}
      <button className="btn btn-red" type="submit" style={{ flex: '0 0 auto', padding: '14px 26px' }}>{buttonText}</button>
      {error && <p className="error-box" role="alert" style={{ flexBasis: '100%', margin: 0 }}>{error}</p>}
    </form>
  );
}
