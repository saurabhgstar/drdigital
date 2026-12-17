import type { Metadata } from 'next';
import AnalyzerForm from './AnalyzerForm';
import { LOCATION_OPTIONS } from '../../../lib/analyzer/dataforseo';

export const metadata: Metadata = { title: 'Free SEO Analyzer', description: 'Get a complete, honest SEO report for any website in about a minute.' };

export default function AnalyzerPage() {
  return (
    <>
      
      <section style={{ background: 'var(--ink)', color: '#fff' }}>
        <div className="container" style={{ maxWidth: 1000, padding: '64px 24px 72px', textAlign: 'center' }}>
          <span className="pill" style={{ background: 'var(--ink-2)', color: '#c9d3f5', border: '1px solid var(--line-dark)', padding: '8px 14px' }}>Free SEO Analyzer · real data, no guesswork</span>
          <h1 style={{ fontSize: 'clamp(34px, 5vw, 52px)', lineHeight: 1.08, marginTop: 18 }}>Get a complete SEO report for any website</h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: '#b6bfdc', maxWidth: 680, margin: '16px auto 0' }}>
            Technical SEO, on-page, speed, backlinks and AI search readiness in one report. Every number shows its source.
          </p>
          <AnalyzerForm locations={LOCATION_OPTIONS} />
        </div>
      </section>
      <section className="container" style={{ padding: '72px 24px' }}>
        <h2 style={{ fontSize: 34, textAlign: 'center' }}>What&apos;s in your report</h2>
        <div className="grid cols-auto" style={{ marginTop: 32 }}>
          {[
            ['Technical SEO', 'Status codes, HTTPS, robots.txt, sitemap, canonical, noindex, broken links.'],
            ['On-page SEO', 'Title, meta description, headings, image alt text, internal links, keyword placement.'],
            ['Speed & mobile', 'Real Core Web Vitals and Lighthouse scores from Google PageSpeed Insights.'],
            ['Backlinks & keywords', 'Domain Rank, backlinks, referring domains and ranking keywords from DataForSEO.'],
            ['AI search readiness', 'Structured data, business identity, FAQs and content depth for ChatGPT and AI Overviews.'],
          ].map(([t, d]) => (
            <div key={t} className="card" style={{ background: 'var(--bg)' }}><b style={{ fontSize: 17 }}>{t}</b><p className="muted" style={{ fontSize: 14, lineHeight: 1.6, margin: '8px 0 0' }}>{d}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}
