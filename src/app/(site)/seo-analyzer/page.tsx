import type { Metadata } from 'next';
import AnalyzerForm from './AnalyzerForm';
import { LOCATION_OPTIONS } from '../../../lib/analyzer/dataforseo';
import { AREAS } from '../../../lib/analyzer/areas';

export const metadata: Metadata = {
  title: 'Free SEO & AI Website Analyzer',
  description: 'Analyze any website in about a minute: SEO, speed, mobile, AI search readiness, content, links and security, with a prioritized fix list and PDF report.',
};

const INSIDE: [string, string][] = [
  ['Health score & issue list', 'Errors, warnings and passed checks, each with what we found, why it matters and how to fix it.'],
  ['Google & social previews', 'See exactly how your page looks in Google results and when shared on WhatsApp, Facebook and LinkedIn.'],
  ['Keywords & content', 'Most used keywords and phrases, keyword density, readability and content depth.'],
  ['Links & images', 'Internal and external links, broken links, nofollow links and images missing alt text.'],
  ['Technical & security', 'Status, redirects, robots.txt, sitemap, canonical, compression, security headers and detected technologies.'],
  ['Speed & Core Web Vitals', 'Mobile and desktop Lighthouse scores, LCP, CLS, TBT and the biggest savings from Google PageSpeed.'],
  ['AI search readiness', 'Schema, business identity, FAQs and llms.txt so ChatGPT and Google AI Overviews can cite you.'],
  ['Branded PDF report', 'Download the full report as a professional PDF to share with your team.'],
];

export default function AnalyzerPage() {
  const total = AREAS.reduce((n, a) => n + a.checks.length, 0);
  return (
    <>
      <section style={{ background: 'linear-gradient(180deg, #121B45 0%, #1B2766 100%)', color: '#fff' }}>
        <div className="container" style={{ maxWidth: 1000, padding: '68px 24px 76px', textAlign: 'center' }}>
          <span className="pill" style={{ background: 'rgba(255,255,255,.08)', color: '#c9d3f5', border: '1px solid rgba(255,255,255,.16)', padding: '8px 14px' }}>Free SEO &amp; AI Website Analyzer · real data, no guesswork</span>
          <h1 style={{ fontSize: 'clamp(34px, 5.2vw, 56px)', lineHeight: 1.06, marginTop: 18 }}>How healthy is your website?</h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: '#b6bfdc', maxWidth: 700, margin: '16px auto 0' }}>
            One report for SEO, speed, mobile, AI search readiness, content, links and security, with a prioritized fix list in plain English.
          </p>
          <AnalyzerForm locations={LOCATION_OPTIONS} buttonText="Analyze website" />
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 26px', marginTop: 22, color: '#c9d3f5', fontSize: 15 }}>
            <span>✓ 100% free</span><span>✓ {total}+ real checks</span><span>✓ Results in about a minute</span><span>✓ Branded PDF report</span>
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: '76px 24px 30px' }}>
        <div style={{ textAlign: 'center', maxWidth: 740, margin: '0 auto' }}>
          <span className="eyebrow">6 areas that decide your growth</span>
          <h2 style={{ fontSize: 'clamp(28px, 3.8vw, 40px)', marginTop: 10 }}>Scored separately, so you know exactly where to start</h2>
        </div>
        <div className="grid cols-3" style={{ marginTop: 34 }}>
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

      <section style={{ background: 'var(--bg)', marginTop: 50 }}>
        <div className="container" style={{ padding: '70px 24px' }}>
          <div style={{ textAlign: 'center' }}>
            <span className="eyebrow">What&apos;s in your report</span>
            <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 38px)', marginTop: 10 }}>Agency-grade analysis, explained simply</h2>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16, marginTop: 30 }}>
            {INSIDE.map(([t, d]) => (
              <div key={t} className="card"><b style={{ fontSize: 17 }}>{t}</b><p className="muted" style={{ fontSize: 14, lineHeight: 1.6, margin: '8px 0 0' }}>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: '70px 24px 90px' }}>
        <div style={{ textAlign: 'center' }}>
          <span className="eyebrow">How it works</span>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 38px)', marginTop: 10 }}>Your report in three simple steps</h2>
        </div>
        <div className="grid cols-3" style={{ marginTop: 30 }}>
          {[
            ['1', 'Enter your website', 'Type your domain. Add a main keyword and market if you want keyword checks.'],
            ['2', 'We scan your site', 'Real checks on your live page, plus Google PageSpeed data for speed and Core Web Vitals.'],
            ['3', 'Get your fix list', 'See your scores, previews and a prioritized fix list. Download the branded PDF.'],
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
