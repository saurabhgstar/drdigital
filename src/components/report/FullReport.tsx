/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react';
import type { AnalysisResult, PageSpeedResult } from '../../lib/analyzer/types';
import { AREAS, areaResults, tone } from '../../lib/analyzer/areas';
import IssuesExplorer, { type IssueRow } from './IssuesExplorer';
import PdfButton from './PdfButton';

const fmt = (n: number) => n.toLocaleString('en-US');
const sec = (ms: number) => (ms / 1000).toFixed(1) + ' s';

const NAV: [string, string][] = [
  ['overview', 'Overview'], ['issues', 'Issues'], ['onpage', 'On-page SEO'], ['content', 'Content & keywords'],
  ['links', 'Links & images'], ['technical', 'Technical & security'], ['speed', 'Speed & mobile'], ['ai', 'AI search readiness'], ['traffic', 'Traffic & audience'], ['backlinks', 'Backlinks & rankings'],
];

function Section({ id, title, sub, children }: { id: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section id={id} className="card rep-sec" aria-labelledby={`${id}-h`}>
      <div className="rep-sec-head">
        <h2 id={`${id}-h`}>{title}</h2>
        {sub && <span className="muted small">{sub}</span>}
      </div>
      {children}
    </section>
  );
}

function popLabel(rank: number | null | undefined) {
  if (!rank) return 'Not in the top 1M sites (Tranco)';
  return rank <= 10000 ? 'Top 10K worldwide (Tranco)' : rank <= 100000 ? 'Top 100K worldwide (Tranco)' : rank <= 500000 ? 'Top 500K worldwide (Tranco)' : 'Top 1M worldwide (Tranco)';
}

function Tile({ label, value, note, color }: { label: string; value: ReactNode; note?: ReactNode; color?: string }) {
  return (
    <div className="rep-tile">
      <div className="muted small">{label}</div>
      <div className="v" style={color ? { color } : undefined}>{value}</div>
      {note && <div className="note">{note}</div>}
    </div>
  );
}

function Ring({ score, size = 120, label }: { score: number | null; size?: number; label?: string }) {
  const t = tone(score);
  const dash = (((score ?? 0) / 100) * 339.3).toFixed(1);
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
      <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label={`${label || 'Score'} ${score ?? 'not measured'}${score !== null ? ' out of 100' : ''}`}>
        <circle cx="70" cy="70" r="54" fill="none" stroke="#e9edf9" strokeWidth="14" />
        {score !== null && <circle cx="70" cy="70" r="54" fill="none" stroke={t.color} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${dash} 339.3`} transform="rotate(-90 70 70)" />}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ font: `800 ${Math.round(size / 3.3)}px var(--head)`, lineHeight: 1, color: score === null ? 'var(--muted)' : undefined }}>{score ?? '—'}</span>
        {score !== null && size >= 110 && <span className="muted" style={{ fontSize: 11 }}>out of 100</span>}
      </div>
    </div>
  );
}

function Bar({ value, max = 100, color }: { value: number; max?: number; color: string }) {
  return <div className="rep-bar"><div style={{ width: `${Math.max(2, Math.min(100, (value / max) * 100))}%`, background: color }} /></div>;
}

const ok = (b: boolean) => <span className={`pill ${b ? 'pass' : 'warn'}`}>{b ? 'Yes' : 'No'}</span>;

function Vital({ name, value, good, poor, unit, digits = 0, target }: { name: string; value: number | null; good: number; poor: number; unit: string; digits?: number; target: string }) {
  if (value === null) return <Tile label={name} value="—" note="Not reported" />;
  const s = value <= good ? 'pass' : value <= poor ? 'warn' : 'fail';
  const color = s === 'pass' ? '#1A7F45' : s === 'warn' ? '#9A5B00' : '#C41A20';
  const shown = unit === 's' ? (value / 1000).toFixed(1) : value.toFixed(digits);
  return <Tile label={name} value={`${shown}${unit === 's' ? ' s' : unit}`} color={color} note={<>{s === 'pass' ? 'Good' : s === 'warn' ? 'Needs improvement' : 'Poor'} · target {target}</>} />;
}

function SpeedColumn({ p, title }: { p: PageSpeedResult | null; title: string }) {
  if (!p) return null;
  return (
    <div style={{ flex: '1 1 320px', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Ring score={p.performance} size={96} label={`${title} performance`} />
        <div>
          <b style={{ fontSize: 17 }}>{title}</b>
          <div className="muted small">Google Lighthouse performance score</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            {p.seo !== null && <span className="pill info">SEO {p.seo}</span>}
            {p.accessibility !== null && <span className="pill info">Accessibility {p.accessibility}</span>}
            {p.bestPractices !== null && <span className="pill info">Best practices {p.bestPractices}</span>}
          </div>
        </div>
      </div>
      <div className="rep-tiles" style={{ marginTop: 14 }}>
        <Vital name="Largest Contentful Paint" value={p.lcpMs} good={2500} poor={4000} unit="s" target="2.5 s" />
        <Vital name="First Contentful Paint" value={p.fcpMs} good={1800} poor={3000} unit="s" target="1.8 s" />
        <Vital name="Total Blocking Time" value={p.tbtMs} good={200} poor={600} unit=" ms" target="200 ms" />
        <Vital name="Cumulative Layout Shift" value={p.cls} good={0.1} poor={0.25} unit="" digits={2} target="0.1" />
      </div>
      {p.fieldLcpMs !== null && <p className="muted small" style={{ marginTop: 10 }}>Real Chrome users (field data): LCP {sec(p.fieldLcpMs)}{p.fieldCategory ? ` · ${p.fieldCategory.toLowerCase().replace(/_/g, ' ')}` : ''}.</p>}
      {p.opportunities.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <b className="small">Biggest savings</b>
          <ul className="rep-list">{p.opportunities.slice(0, 5).map((o) => <li key={o.title}><span>{o.title}</span><b style={{ color: '#9A5B00' }}>{sec(o.savingsMs)}</b></li>)}</ul>
        </div>
      )}
    </div>
  );
}

export default function FullReport({ id, r, unlocked, autoOpenPdf, teamTools }: { id: string; r: AnalysisResult; unlocked: boolean; autoOpenPdf: boolean; teamTools?: ReactNode }) {
  const d = r.details;
  const areas = areaResults(r);
  const areaOf = new Map<string, string>();
  for (const a of AREAS) for (const c of a.checks) areaOf.set(c, a.name);
  const rows: IssueRow[] = r.checks.map((c) => ({ id: c.id, title: c.title, status: c.status, found: c.found, why: c.why, fix: c.fix, weight: c.weight, area: areaOf.get(c.id) || 'SEO' }));
  const overall = tone(r.score);
  const checked = new Date(r.checkedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const mobile = r.pagespeed.mobile;
  const bl = r.backlinks;
  const blOk = bl.connected && !bl.error;
  const tr = r.traffic;
  const trOk = !!(tr?.estimates?.connected && !tr.estimates.error && tr.estimates.countries.length);
  const topC = trOk ? [...tr!.estimates!.countries].sort((a, b) => (b.organic || 0) - (a.organic || 0))[0] : null;
  const needNew = <p className="muted" style={{ margin: 0 }}>This section is available on reports created after our December 2026 update. <a href="/seo-analyzer">Run a new check</a> to see it.</p>;
  const tLen = d?.serp.title.length ?? 0;
  const dLen = d?.serp.description.length ?? 0;
  const lenColor = (n: number, lo: number, hi: number) => (n === 0 ? '#C41A20' : n < lo || n > hi ? '#9A5B00' : '#1A7F45');

  return (
    <div className="rep">
      {/* Header */}
      <div className="card rep-head">
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', minWidth: 0 }}>
          <span aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #3952A5, #121B45)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', font: '800 22px var(--head)', flex: 'none' }}>{r.host.replace(/^www\./, '').charAt(0).toUpperCase()}</span>
          <div style={{ minWidth: 0 }}>
            <div className="eyebrow" style={{ fontSize: 11 }}>Website analysis report</div>
            <h1 style={{ fontSize: 26, overflowWrap: 'anywhere' }}>{r.host}</h1>
            <div className="muted small" style={{ overflowWrap: 'anywhere' }}>{r.finalUrl} · Checked {checked} · Market: {r.location}{r.keyword ? ` · Keyword: “${r.keyword}”` : ''}</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <PdfButton id={id} unlocked={unlocked} autoOpen={autoOpenPdf} />
          <a className="btn btn-ghost" href="/seo-analyzer">New analysis</a>
        </div>
      </div>
      {teamTools}

      {/* KPI strip */}
      <div className="rep-kpis">
        <div className="rep-kpi big">
          <Ring score={r.score} size={92} label="Health score" />
          <div><div className="muted small">Health score</div><b style={{ color: overall.color, fontSize: 18 }}>{overall.label}</b><div className="muted" style={{ fontSize: 12 }}>{r.counts.pass + r.counts.warn + r.counts.fail} checks scored</div></div>
        </div>
        <div className="rep-kpi"><div className="muted small">Errors</div><div className="v" style={{ color: '#C41A20' }}>{r.counts.fail}</div><div className="note">Fix these first</div></div>
        <div className="rep-kpi"><div className="muted small">Warnings</div><div className="v" style={{ color: '#9A5B00' }}>{r.counts.warn}</div><div className="note">Improvements</div></div>
        <div className="rep-kpi"><div className="muted small">Passed</div><div className="v" style={{ color: '#1A7F45' }}>{r.counts.pass}</div><div className="note">Already working</div></div>
        <div className="rep-kpi"><div className="muted small">Mobile speed</div><div className="v">{mobile?.performance ?? '—'}</div><div className="note">{mobile ? 'Google PageSpeed' : 'Not measured'}</div></div>
        <div className="rep-kpi"><div className="muted small">Domain Rank</div><div className="v">{blOk && bl.rank != null ? fmt(bl.rank) : '—'}</div><div className="note">{blOk ? 'DataForSEO, 0–1000' : 'In full report'}</div></div>
      </div>

      <div className="rep-layout">
        <nav className="rep-nav" aria-label="Report sections">
          {NAV.map(([k, l]) => <a key={k} href={`#${k}`}>{l}</a>)}
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 10, paddingTop: 12 }}>
            <PdfButton id={id} unlocked={false} mode="review" label="Free expert review" className="btn btn-red" />
          </div>
        </nav>

        <div className="rep-main">
          <Section id="overview" title="Overview" sub="Every number comes from a check we ran or a named source">
            <p style={{ lineHeight: 1.7, margin: 0, color: '#2e3653' }}>{r.summary}</p>
            <div className="rep-areas">
              {areas.map((a) => (
                <div key={a.id} className="rep-area">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
                    <b>{a.name}</b><b style={{ color: a.color }}>{a.score ?? 'n/a'}</b>
                  </div>
                  <Bar value={a.score ?? 0} color={a.color} />
                  <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{a.score === null ? 'Needs Google PageSpeed data' : `${a.errors} errors · ${a.warnings} warnings · ${a.passed} passed`}</div>
                </div>
              ))}
            </div>
            {r.pagespeed.error && <p className="muted small" style={{ marginTop: 12 }}>Google PageSpeed data was not available for this check ({r.pagespeed.error}). Speed and mobile scores are left out rather than estimated.</p>}
            {r.quickWins.length > 0 && (
              <div className="rep-wins">
                <b>Top {r.quickWins.length} quick wins</b>
                <ol>{r.quickWins.map((q, i) => <li key={i}><b>{q.title}.</b> {q.detail}</li>)}</ol>
              </div>
            )}
          </Section>

          <Section id="issues" title="Issues" sub="Click a row for what we found, why it matters and how to fix it">
            <IssuesExplorer rows={rows} areas={AREAS.map((a) => a.name)} />
          </Section>

          <Section id="onpage" title="On-page SEO" sub="How your page appears in Google and on social media">
            {!d ? needNew : (
              <>
                <div className="rep-cols">
                  <div style={{ flex: '1 1 420px', minWidth: 0 }}>
                    <b className="small">Google search preview</b>
                    <div className="serp">
                      <div className="serp-url">{d.serp.displayUrl.split('/').join(' › ')}</div>
                      <div className="serp-title">{d.serp.title || <i>No title tag</i>}</div>
                      <div className="serp-desc">{d.serp.description || <i>No meta description: Google will pick text from the page.</i>}</div>
                    </div>
                    <div className="rep-tiles" style={{ marginTop: 12 }}>
                      <Tile label="Title length" value={`${tLen} chars`} color={lenColor(tLen, 30, 60)} note="Best: 50–60" />
                      <Tile label="Description length" value={`${dLen} chars`} color={lenColor(dLen, 70, 160)} note="Best: 140–160" />
                    </div>
                  </div>
                  <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                    <b className="small">Social share preview (Facebook, LinkedIn, WhatsApp)</b>
                    <div className="og-card">
                      {d.social.ogImage ? <img src={d.social.ogImage} alt="" loading="lazy" /> : <div className="og-noimg">No og:image set</div>}
                      <div style={{ padding: '10px 12px' }}>
                        <div className="muted" style={{ fontSize: 11, textTransform: 'uppercase' }}>{r.host}</div>
                        <b style={{ display: 'block', marginTop: 2 }}>{d.social.ogTitle || d.serp.title || 'No og:title'}</b>
                        <div className="muted small" style={{ marginTop: 2 }}>{(d.social.ogDescription || d.serp.description || '').slice(0, 110)}</div>
                      </div>
                    </div>
                    <div className="muted small" style={{ marginTop: 8 }}>Twitter card: {d.social.twitterCard || 'not set'}</div>
                  </div>
                </div>
                <div style={{ marginTop: 22 }}>
                  <b className="small">Heading structure</b>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '8px 0 10px' }}>
                    {Object.entries(d.headingCounts).map(([k, v]) => <span key={k} className={`pill ${k === 'h1' ? (v === 1 ? 'pass' : 'warn') : 'info'}`}>{k.toUpperCase()}: {v}</span>)}
                  </div>
                  {d.headings.length === 0 ? <p className="muted small">No headings found.</p> : (
                    <details open={d.headings.length <= 14}>
                      <summary className="small" style={{ cursor: 'pointer', fontWeight: 600 }}>Show outline ({d.headings.length})</summary>
                      <ul className="h-outline">{d.headings.map((h, i) => <li key={i} style={{ paddingLeft: (h.level - 1) * 18 }}><span className="tag">H{h.level}</span>{h.text}</li>)}</ul>
                    </details>
                  )}
                </div>
              </>
            )}
          </Section>

          <Section id="content" title="Content & keywords" sub="Main content only: menus, header and footer are left out">
            {!d ? needNew : (
              <>
                <div className="rep-tiles">
                  <Tile label="Words" value={r.metrics.find((m) => m.label === 'Words on page')?.value ?? '—'} note="300+ recommended" />
                  <Tile label="Readability" value={d.readability.flesch ?? '—'} note={d.readability.label} />
                  <Tile label="Avg. sentence" value={d.readability.avgSentenceWords ? `${d.readability.avgSentenceWords} words` : '—'} note="Under 20 reads best" />
                  <Tile label="Text to HTML" value={`${d.textHtmlRatio}%`} note="Share of visible text" />
                </div>
                <div className="rep-cols" style={{ marginTop: 18 }}>
                  <div style={{ flex: '1 1 340px', minWidth: 0 }}>
                    <b className="small">Most used keywords</b>
                    {d.keywords.length === 0 ? <p className="muted small">Not enough text to list keywords.</p> : (
                      <table className="t" style={{ marginTop: 8 }}>
                        <thead><tr><th>Keyword</th><th className="r">Times</th><th style={{ width: '40%' }}>Density</th></tr></thead>
                        <tbody>{d.keywords.map((k) => (
                          <tr key={k.word}><td style={{ fontWeight: 600 }}>{k.word}</td><td className="r">{k.count}</td><td><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Bar value={k.density} max={Math.max(3, d.keywords[0].density)} color="#3952A5" /><span className="small" style={{ minWidth: 38 }}>{k.density}%</span></div></td></tr>
                        ))}</tbody>
                      </table>
                    )}
                  </div>
                  <div style={{ flex: '1 1 260px', minWidth: 0 }}>
                    <b className="small">Top phrases</b>
                    {d.phrases.length === 0 ? <p className="muted small">No repeated two-word phrases.</p> : (
                      <ul className="rep-list">{d.phrases.map((p) => <li key={p.phrase}><span>{p.phrase}</span><b>{p.count}×</b></li>)}</ul>
                    )}
                    {r.keyword && (() => {
                      const c = r.checks.find((x) => x.id === 'keyword');
                      return c ? <div className="rep-note"><b>Target keyword “{r.keyword}”</b><br />{c.found}</div> : null;
                    })()}
                  </div>
                </div>
              </>
            )}
          </Section>

          <Section id="links" title="Links & images" sub="Links and images found on this page">
            {!d ? needNew : (
              <>
                <div className="rep-tiles">
                  <Tile label="Internal links" value={fmt(d.links.internalCount)} />
                  <Tile label="External links" value={fmt(d.links.externalCount)} note={`${d.links.nofollowCount} nofollow`} />
                  <Tile label="Broken links" value={d.links.broken.length} color={d.links.broken.length ? '#C41A20' : '#1A7F45'} note={`${d.links.checked} internal links tested`} />
                  <Tile label="Images" value={d.images.total} note={`${d.images.missingAltCount} without alt · ${d.images.lazy} lazy-loaded`} />
                </div>
                {d.links.broken.length > 0 && <div className="error-box" style={{ marginTop: 14 }}><b>Broken links:</b> {d.links.broken.join(', ')}</div>}
                <div className="rep-cols" style={{ marginTop: 16 }}>
                  <details style={{ flex: '1 1 340px', minWidth: 0 }}>
                    <summary className="small" style={{ cursor: 'pointer', fontWeight: 600 }}>Internal links ({d.links.internalCount})</summary>
                    <table className="t small" style={{ marginTop: 8 }}><tbody>{d.links.internal.map((l) => <tr key={l.url}><td style={{ overflowWrap: 'anywhere' }}>{l.text || <i className="muted">no anchor text</i>}</td><td style={{ overflowWrap: 'anywhere', color: 'var(--blue)' }}>{l.url.replace(/^https?:\/\/[^/]+/, '') || '/'}</td></tr>)}</tbody></table>
                  </details>
                  <details style={{ flex: '1 1 340px', minWidth: 0 }}>
                    <summary className="small" style={{ cursor: 'pointer', fontWeight: 600 }}>External links ({d.links.externalCount})</summary>
                    <table className="t small" style={{ marginTop: 8 }}><tbody>{d.links.external.map((l) => <tr key={l.url}><td style={{ overflowWrap: 'anywhere' }}>{l.text || <i className="muted">no anchor text</i>}</td><td style={{ overflowWrap: 'anywhere', color: 'var(--blue)' }}>{l.url.replace(/^https?:\/\//, '').slice(0, 70)}</td><td>{l.nofollow && <span className="pill info">nofollow</span>}</td></tr>)}</tbody></table>
                  </details>
                </div>
                {d.images.missingAlt.length > 0 && (
                  <details style={{ marginTop: 12 }}>
                    <summary className="small" style={{ cursor: 'pointer', fontWeight: 600 }}>Images without alt text ({d.images.missingAltCount})</summary>
                    <ul className="rep-list">{d.images.missingAlt.map((u) => <li key={u}><span style={{ overflowWrap: 'anywhere' }}>{u.replace(/^https?:\/\/[^/]+/, '')}</span></li>)}</ul>
                  </details>
                )}
              </>
            )}
          </Section>

          <Section id="technical" title="Technical & security" sub="Server, crawling and security set-up">
            {!d ? needNew : (
              <>
                <div className="rep-cols">
                  <table className="t kv" style={{ flex: '1 1 380px' }}>
                    <tbody>
                      <tr><th>HTTP status</th><td><span className={`pill ${d.technical.status < 300 ? 'pass' : 'fail'}`}>{d.technical.status}</span></td></tr>
                      <tr><th>HTTPS</th><td>{ok(d.technical.https)}</td></tr>
                      <tr><th>Redirects</th><td>{d.technical.redirects.length ? `${d.technical.redirects.length} hop${d.technical.redirects.length > 1 ? 's' : ''}` : 'None'}</td></tr>
                      <tr><th>Server response</th><td>{sec(d.technical.responseMs)}</td></tr>
                      <tr><th>HTML size</th><td>{fmt(d.technical.htmlKb)} KB</td></tr>
                      <tr><th>Compression</th><td>{d.technical.compression ? <span className="pill pass">{d.technical.compression}</span> : <span className="pill warn">Off</span>}</td></tr>
                      <tr><th>Server</th><td>{d.technical.server || '—'}</td></tr>
                    </tbody>
                  </table>
                  <table className="t kv" style={{ flex: '1 1 380px' }}>
                    <tbody>
                      <tr><th>robots.txt</th><td>{ok(d.technical.robotsTxt)}</td></tr>
                      <tr><th>XML sitemap</th><td>{d.technical.sitemap ? <>{ok(true)} <span className="muted small">{fmt(d.technical.sitemap.count)} {d.technical.sitemap.isIndex ? 'sitemaps' : 'URLs'}</span></> : ok(false)}</td></tr>
                      <tr><th>Canonical</th><td style={{ overflowWrap: 'anywhere' }}>{d.technical.canonical || <span className="pill warn">Not set</span>}</td></tr>
                      <tr><th>Meta robots</th><td>{d.technical.metaRobots || 'index, follow (default)'}</td></tr>
                      <tr><th>Language</th><td>{d.technical.lang || <span className="pill warn">Not set</span>}</td></tr>
                      <tr><th>Charset</th><td>{d.technical.charset || <span className="pill warn">Not set</span>}</td></tr>
                      <tr><th>Favicon</th><td>{ok(d.technical.favicon)}</td></tr>
                      <tr><th>Hreflang tags</th><td>{d.technical.hreflang}</td></tr>
                    </tbody>
                  </table>
                </div>
                <div className="rep-cols" style={{ marginTop: 18 }}>
                  <div style={{ flex: '1 1 300px' }}>
                    <b className="small">Security headers</b>
                    <ul className="rep-list">
                      {([['Strict-Transport-Security (HSTS)', d.security.hsts], ['Content-Security-Policy', d.security.csp], ['X-Frame-Options / frame-ancestors', d.security.xFrameOptions], ['X-Content-Type-Options', d.security.xContentType], ['Referrer-Policy', d.security.referrerPolicy]] as [string, boolean][]).map(([n, v]) => <li key={n}><span>{n}</span>{ok(v)}</li>)}
                    </ul>
                  </div>
                  <div style={{ flex: '1 1 300px' }}>
                    <b className="small">Detected technologies</b>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      {d.tech.length ? d.tech.map((t) => <span key={t} className="chip">{t}</span>) : <span className="muted small">No common platform or tracking tag recognised.</span>}
                    </div>
                    <b className="small" style={{ display: 'block', marginTop: 16 }}>Page resources</b>
                    <div className="muted small" style={{ marginTop: 6, lineHeight: 1.7 }}>
                      {d.resources.scripts} scripts ({d.resources.externalScripts} from other domains) · {d.resources.stylesheets} stylesheets · {d.resources.iframes} iframes
                      {d.resources.thirdPartyDomains.length > 0 && <><br />Third-party: {d.resources.thirdPartyDomains.slice(0, 8).join(', ')}</>}
                    </div>
                  </div>
                </div>
              </>
            )}
          </Section>

          <Section id="speed" title="Speed & mobile" sub="Source: Google PageSpeed Insights (Lighthouse lab test)">
            {mobile ? (
              <div className="rep-cols"><SpeedColumn p={mobile} title="Mobile" /><SpeedColumn p={r.pagespeed.desktop} title="Desktop" /></div>
            ) : (
              <p className="muted" style={{ margin: 0, lineHeight: 1.6 }}>Google PageSpeed data was not available for this check{r.pagespeed.error ? ` (${r.pagespeed.error})` : ''}, so speed is not scored rather than guessed. Server response time ({r.details ? sec(r.details.technical.responseMs) : '—'}) and compression are still checked in the Technical section.</p>
            )}
          </Section>

          <Section id="ai" title="AI search readiness" sub="How easily ChatGPT, Gemini and Google AI Overviews can understand and cite this site">
            <div className="rep-tiles">
              {r.checks.filter((c) => ['schema', 'entity', 'faq', 'llms', 'contact'].includes(c.id)).map((c) => (
                <Tile key={c.id} label={c.title} value={c.status === 'pass' ? '✓' : c.status === 'info' ? 'i' : '!'} color={c.status === 'pass' ? '#1A7F45' : c.status === 'info' ? '#3952A5' : '#9A5B00'} note={c.found} />
              ))}
            </div>
            {d && d.schemaTypes.length > 0 && <div style={{ marginTop: 14 }}><b className="small">Schema types found: </b>{d.schemaTypes.map((t) => <span key={t} className="chip" style={{ marginRight: 6 }}>{t}</span>)}</div>}
          </Section>

          {tr && (
            <Section id="traffic" title="Traffic & audience" sub="Estimates and signals, clearly marked. These are not your Google Analytics numbers">
              {trOk ? (
                <>
                  <div className="rep-tiles">
                    <Tile label="Est. monthly search visits" value={fmt(tr.estimates!.total || 0)} note="Organic, 6 main markets" />
                    <Tile label="Top market" value={topC ? topC.name : '—'} note={topC ? `${fmt(topC.organic || 0)} est. visits/mo` : undefined} />
                    <Tile label="Global popularity" value={tr.tranco?.rank ? `#${fmt(tr.tranco.rank)}` : '—'} note={popLabel(tr.tranco?.rank)} />
                    <Tile label="Real-user data (Google)" value={tr.crux ? 'Yes' : tr.crux === false ? 'No' : '—'} note={tr.crux ? 'Enough Chrome visitors' : 'Low or unknown traffic'} />
                  </div>
                  <div className="scroll-x" style={{ marginTop: 14 }}>
                    <table className="t" style={{ minWidth: 520 }}>
                      <thead><tr><th>Country</th><th className="r">Est. search visits / mo</th><th className="r">Ranking keywords</th><th className="r">Est. paid visits / mo</th><th style={{ width: '30%' }}>Share</th></tr></thead>
                      <tbody>{[...tr.estimates!.countries].sort((a, b) => (b.organic || 0) - (a.organic || 0)).map((c) => {
                        const share = tr.estimates!.total ? Math.round(((c.organic || 0) / tr.estimates!.total) * 100) : 0;
                        return <tr key={c.code}><td style={{ fontWeight: 600 }}>{c.name}</td><td className="r">{c.organic != null ? fmt(c.organic) : '–'}</td><td className="r">{c.keywords != null ? fmt(c.keywords) : '–'}</td><td className="r">{c.paid != null ? fmt(c.paid) : '–'}</td>
                          <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ flex: 1, height: 8, borderRadius: 4, background: '#E8ECF6', overflow: 'hidden' }}><span style={{ display: 'block', width: `${share}%`, height: '100%', background: '#3952A5' }} /></span><span className="small muted" style={{ width: 34, textAlign: 'right' }}>{share}%</span></div></td></tr>;
                      })}</tbody>
                    </table>
                  </div>
                  <p className="muted small" style={{ margin: '10px 0 0', lineHeight: 1.6 }}>Source: DataForSEO Labs (Google). Visits are estimated from the keywords the site ranks for and their search volumes. Direct, social, referral and email traffic is not included.</p>
                </>
              ) : (
                <div className="rep-tiles">
                  <Tile label="Global popularity" value={tr.tranco?.rank ? `#${fmt(tr.tranco.rank)}` : '—'} note={popLabel(tr.tranco?.rank)} />
                  <Tile label="Real-user data (Google)" value={tr.crux ? 'Yes' : tr.crux === false ? 'No' : '—'} note={tr.crux ? 'Enough Chrome visitors to measure' : tr.crux === false ? 'Too few visitors to measure' : 'Speed test unavailable'} />
                  <Tile label="Target markets found" value={tr.markets.length || '—'} note="From signals on the page" />
                </div>
              )}
              <h3 style={{ fontSize: 16, margin: '18px 0 8px' }}>Likely target markets</h3>
              {tr.markets.length ? (
                <div style={{ display: 'grid', gap: 8 }}>{tr.markets.map((m) => <div key={m.name} className="small" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}><b style={{ minWidth: 150 }}>{m.name}</b>{m.signals.map((x) => <span key={x} className="chip">{x}</span>)}</div>)}</div>
              ) : <p className="muted small" style={{ margin: 0 }}>The page gives no clear country signals (country domain, hreflang, local phone numbers, currency or address in schema). Adding them helps Google show the site in the right country.</p>}
              {!trOk && (
                <div className="rep-cta" style={{ marginTop: 16 }}>
                  <div>
                    <b style={{ fontSize: 17 }}>Want estimated visits by country?</b>
                    <p className="muted small" style={{ margin: '6px 0 0', lineHeight: 1.6 }}>{tr.estimates?.error ? 'Traffic estimates could not be loaded right now, so they are left out rather than guessed.' : 'Country-by-country traffic estimates and competitor comparisons are part of our full audit, sent within 24 hours.'}</p>
                  </div>
                  <PdfButton id={id} unlocked={false} mode="review" label="Get the full audit free" className="btn btn-red" />
                </div>
              )}
            </Section>
          )}

          <Section id="backlinks" title="Backlinks & rankings" sub={blOk ? `Source: DataForSEO, Google ${bl.locationName}` : undefined}>
            {blOk ? (
              <>
                <div className="rep-tiles">
                  <Tile label="Domain Rank" value={bl.rank != null ? fmt(bl.rank) : '—'} note="0–1000 scale" />
                  <Tile label="Backlinks" value={bl.backlinks != null ? fmt(bl.backlinks) : '—'} />
                  <Tile label="Referring domains" value={bl.referringDomains != null ? fmt(bl.referringDomains) : '—'} />
                  <Tile label="Ranking keywords" value={bl.totalKeywords != null ? fmt(bl.totalKeywords) : '—'} />
                </div>
                {bl.keywords && bl.keywords.length > 0 && (
                  <div className="scroll-x" style={{ marginTop: 14 }}>
                    <table className="t" style={{ minWidth: 600 }}>
                      <thead><tr><th>Keyword</th><th className="r">Position</th><th className="r">Searches / mo</th><th>Ranking URL</th></tr></thead>
                      <tbody>{bl.keywords.map((k, i) => <tr key={i}><td style={{ fontWeight: 600 }}>{k.keyword}</td><td className="r">{k.position}</td><td className="r">{k.searchVolume?.toLocaleString('en-US') ?? '–'}</td><td style={{ color: 'var(--blue)', overflowWrap: 'anywhere' }}>{k.url}</td></tr>)}</tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              <div className="rep-cta">
                <div>
                  <b style={{ fontSize: 17 }}>See backlinks, competitors and keyword rankings</b>
                  <p className="muted small" style={{ margin: '6px 0 0', lineHeight: 1.6 }}>{bl.error ? 'Backlink data could not be loaded right now, so it is left out rather than estimated.' : 'Backlink and ranking data is part of our full audit. A strategist will add it to your report and send a fix plan within 24 hours.'}</p>
                </div>
                <PdfButton id={id} unlocked={false} mode="review" label="Get the full audit free" className="btn btn-red" />
              </div>
            )}
          </Section>

          <div className="card rep-final">
            <div>
              <h2 style={{ fontSize: 24 }}>Want these issues fixed for you?</h2>
              <p style={{ color: '#b6bfdc', lineHeight: 1.6, margin: '8px 0 0' }}>Our certified team will review this report, add competitor and keyword research, and send a step-by-step plan within 24 hours. Free, no obligation.</p>
            </div>
            <PdfButton id={id} unlocked={false} mode="review" label="Get my free expert review" className="btn btn-red" />
          </div>
          <p className="muted small" style={{ textAlign: 'center' }}>We only show what we measured or what a named data source reports. We never invent traffic forecasts or promise rankings.</p>
        </div>
      </div>
    </div>
  );
}
