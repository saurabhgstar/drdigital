import type { Metadata } from 'next';
import AnalyzerForm from '../seo-analyzer/AnalyzerForm';
import { LOCATION_OPTIONS } from '../../../lib/analyzer/dataforseo';
import { AREAS, TOTAL_CHECKS } from '../../../lib/analyzer/areas';

export const metadata: Metadata = {
  title: 'Free AI Website Checker',
  description: 'Check your website health in about a minute: SEO, speed, mobile, AI search readiness, content and trust, with plain-English fixes.',
};

export default function AiCheckerPage() {
  return (
    <>
      <section style={{ background: 'linear-gradient(180deg, #121B45 0%, #1B2766 100%)', color: '#fff' }}>
        <div className="container" style={{ maxWidth: 980, padding: '72px 24px 80px', textAlign: 'center' }}>
          <span className="pill" style={{ background: 'rgba(255,255,255,.08)', color: '#c9d3f5', border: '1px solid rgba(255,255,255,.16)', padding: '8px 14px' }}>Free AI Website Checker</span>
          <h1 style={{ fontSize: 'clamp(36px, 5.4vw, 58px)', lineHeight: 1.06, marginTop: 18 }}>How healthy is your website?</h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: '#b6bfdc', maxWidth: 660, margin: '16px auto 0' }}>
            Enter your website and get a health score across SEO, speed, mobile, AI search readiness, content and trust, with a clear list of what to fix first.
          </p>
          <AnalyzerForm locations={LOCATION_OPTIONS} simple reportPath="/ai-website-checker/report" buttonText="Analyze my website" />
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 26px', marginTop: 22, color: '#c9d3f5', fontSize: 15 }}>
            <span>✓ 100% free</span><span>✓ No sign-up needed</span><span>✓ {TOTAL_CHECKS}+ real checks</span><span>✓ Plain-English fixes</span>
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: '80px 24px 40px' }}>
        <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto' }}>
          <span className="eyebrow">What we check</span>
          <h2 style={{ fontSize: 'clamp(30px, 4vw, 42px)', marginTop: 10 }}>{TOTAL_CHECKS}+ checks across 6 areas that decide your growth</h2>
        </div>
        <div className="grid cols-3" style={{ marginTop: 36 }}>
          {AREAS.map((a) => (
            <div key={a.id} className="card">
              <span style={{ width: 46, height: 46, borderRadius: 12, background: '#E9EDF9', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3952A5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={a.icon} /></svg>
              </span>
              <h3 style={{ fontSize: 20, marginTop: 14 }}>{a.name}</h3>
              <p className="muted" style={{ lineHeight: 1.6, margin: '6px 0 0' }}>{a.note}.</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ padding: '40px 24px 90px' }}>
        <div style={{ textAlign: 'center' }}>
          <span className="eyebrow">How it works</span>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 38px)', marginTop: 10 }}>Your report in three simple steps</h2>
        </div>
        <div className="grid cols-3" style={{ marginTop: 32 }}>
          {[
            ['1', 'Enter your website', 'Type your domain. No sign-up, no credit card.'],
            ['2', 'We scan your site', 'Real checks on SEO, speed, mobile, AI search, content and security, using your live page and Google PageSpeed data.'],
            ['3', 'Get your fix list', 'See your scores and a prioritized list of fixes in plain English. Download it as a PDF.'],
          ].map(([n, t, d]) => (
            <div key={n} className="card">
              <span style={{ width: 40, height: 40, borderRadius: '50%', background: '#D91C22', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', font: '800 17px var(--head)' }}>{n}</span>
              <h3 style={{ fontSize: 20, marginTop: 14 }}>{t}</h3>
              <p className="muted" style={{ lineHeight: 1.6, margin: '6px 0 0' }}>{d}</p>
            </div>
          ))}
        </div>
        <p className="muted small" style={{ textAlign: 'center', marginTop: 28 }}>
          Every score comes from a check we actually ran. If something could not be measured, the report says so instead of guessing.
        </p>
      </section>
    </>
  );
}
