import 'server-only';
import path from 'node:path';
import fs from 'node:fs';
import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet, renderToBuffer } from '@react-pdf/renderer';
import type { AnalysisResult, Status } from './analyzer/types';
import { areaResults } from './analyzer/areas';
import { publicSiteUrl } from './siteUrl';

const C = { ink: '#121B45', blue: '#3952A5', red: '#D91C22', muted: '#4A5373', line: '#DDE2EE', bg: '#F4F6FC' };
const tone = (v: number | null) => (v == null ? C.muted : v >= 80 ? '#1A7F45' : v >= 60 ? '#9A5B00' : '#C41A20');
const badge: Record<Status, { bg: string; color: string; label: string }> = {
  fail: { bg: '#FDE8E9', color: '#C41A20', label: 'Error' },
  warn: { bg: '#FDF1DC', color: '#9A5B00', label: 'Warning' },
  pass: { bg: '#E3F5EA', color: '#1A7F45', label: 'Passed' },
  info: { bg: '#E9EDF9', color: '#3952A5', label: 'Info' },
};

const s = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 10, color: C.ink, paddingBottom: 48 },
  head: { backgroundColor: C.ink, color: '#fff', padding: 36, paddingBottom: 28 },
  logoBox: { backgroundColor: '#fff', borderRadius: 6, padding: 6, width: 150 },
  h1: { fontSize: 26, fontFamily: 'Helvetica-Bold', marginTop: 6 },
  eyebrow: { fontSize: 9, color: '#FF7A7D', fontFamily: 'Helvetica-Bold', marginTop: 22, letterSpacing: 1 },
  body: { paddingHorizontal: 36, paddingTop: 22 },
  h2: { fontSize: 14, fontFamily: 'Helvetica-Bold', marginBottom: 8, marginTop: 16 },
  p: { fontSize: 10, lineHeight: 1.5, color: '#2E3653' },
  row: { flexDirection: 'row' },
  card: { borderWidth: 1, borderColor: C.line, borderRadius: 6, padding: 10 },
  th: { fontSize: 9, color: C.muted, fontFamily: 'Helvetica-Bold', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: '#C9D0E0' },
  td: { fontSize: 9.5, paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: '#E6E9F2' },
  footer: { position: 'absolute', bottom: 20, left: 36, right: 36, flexDirection: 'row', justifyContent: 'space-between', fontSize: 8.5, color: C.muted, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
});

function ReportDoc({ r, preparedFor, preparedBy, reportId }: { r: AnalysisResult; preparedFor?: string | null; preparedBy?: string | null; reportId: string }) {
  // The logo is optional: hosts that move /public elsewhere still get a PDF, just without it.
  const logo = [path.join(process.cwd(), 'public', 'logo.png'), path.join(process.cwd(), '..', 'public_html', 'logo.png')].find((f) => fs.existsSync(f));
  const issues = r.checks.filter((c) => c.status === 'fail' || c.status === 'warn');
  const passed = r.checks.filter((c) => c.status === 'pass');
  const date = new Date(r.checkedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const site = publicSiteUrl();
  return (
    <Document title={`SEO report – ${r.host}`} author="Dr. Digital Ads">
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View style={[s.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
            {logo ? <View style={s.logoBox}><Image src={logo} /></View> : <Text style={{ fontSize: 16, color: '#fff', fontFamily: 'Helvetica-Bold' }}>Dr. Digital Ads</Text>}
            <Text style={{ fontSize: 8.5, color: '#B6BFDC', textAlign: 'right' }}>Report ID {reportId}{'\n'}Prepared {date}</Text>
          </View>
          <Text style={s.eyebrow}>WEBSITE ANALYSIS REPORT</Text>
          <Text style={s.h1}>{r.host}</Text>
          <Text style={{ fontSize: 10, color: '#B6BFDC', marginTop: 4 }}>
            {[preparedFor && `Prepared for: ${preparedFor}`, preparedBy && `Prepared by: ${preparedBy}`, `Market: ${r.location}`].filter(Boolean).join('  ·  ')}
          </Text>
        </View>

        <View style={s.body}>
          <View style={[s.row, { alignItems: 'center' }]}>
            <View style={{ width: 92, height: 92, borderRadius: 46, borderWidth: 8, borderColor: tone(r.score), alignItems: 'center', justifyContent: 'center', marginRight: 18 }}>
              <Text style={{ fontSize: 26, fontFamily: 'Helvetica-Bold' }}>{r.score}</Text>
              <Text style={{ fontSize: 7.5, color: C.muted }}>out of 100</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontFamily: 'Helvetica-Bold', marginBottom: 4 }}>Summary</Text>
              <Text style={s.p}>{r.summary}</Text>
            </View>
          </View>

          <View style={[s.row, { marginTop: 14, gap: 8 }]}>
            {([['Errors', r.counts.fail, '#C41A20'], ['Warnings', r.counts.warn, '#9A5B00'], ['Passed', r.counts.pass, '#1A7F45']] as [string, number, string][]).map(([l, v, col]) => (
              <View key={l} style={[s.card, { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
                <Text style={{ fontSize: 9, color: C.muted }}>{l}</Text><Text style={{ fontSize: 18, fontFamily: 'Helvetica-Bold', color: col }}>{v}</Text>
              </View>
            ))}
          </View>
          <Text style={s.h2}>Score by area</Text>
          <View style={[s.row, { flexWrap: 'wrap', gap: 8 }]}>
            {areaResults(r).map((a) => (
              <View key={a.id} style={[s.card, { width: '32%' }]}>
                <View style={[s.row, { justifyContent: 'space-between' }]}>
                  <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold' }}>{a.name}</Text>
                  <Text style={{ fontSize: 12, fontFamily: 'Helvetica-Bold', color: tone(a.score) }}>{a.score ?? 'n/a'}</Text>
                </View>
                <View style={{ height: 4, backgroundColor: '#E9EDF9', borderRadius: 2, marginTop: 5 }}><View style={{ height: 4, width: `${a.score ?? 0}%`, backgroundColor: tone(a.score), borderRadius: 2 }} /></View>
                <Text style={{ fontSize: 7.5, color: C.muted, marginTop: 4 }}>{a.score === null ? 'Needs Google PageSpeed data' : `${a.errors} errors · ${a.warnings} warnings · ${a.passed} passed`}</Text>
              </View>
            ))}
          </View>

          {r.quickWins.length > 0 && (
            <View style={{ backgroundColor: C.ink, borderRadius: 8, padding: 14, marginTop: 16 }} wrap={false}>
              <Text style={{ color: '#fff', fontFamily: 'Helvetica-Bold', fontSize: 12, marginBottom: 6 }}>Your top {r.quickWins.length} quick wins</Text>
              {r.quickWins.map((q, i) => (
                <Text key={i} style={{ color: '#DCE3FA', fontSize: 9.5, lineHeight: 1.5, marginTop: 4 }}>{i + 1}. <Text style={{ color: '#fff', fontFamily: 'Helvetica-Bold' }}>{q.title}.</Text> {q.detail}</Text>
              ))}
            </View>
          )}
          {!r.details && (<>
          <Text style={s.h2}>Key measurements</Text>
          <View style={s.row}>
            <Text style={[s.th, { flex: 2 }]}>Metric</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Value</Text><Text style={[s.th, { flex: 2, paddingLeft: 12 }]}>Source</Text>
          </View>
          {r.metrics.map((m) => (
            <View key={m.label} style={s.row} wrap={false}>
              <Text style={[s.td, { flex: 2 }]}>{m.label}</Text><Text style={[s.td, { flex: 1, textAlign: 'right', fontFamily: 'Helvetica-Bold' }]}>{m.value}</Text><Text style={[s.td, { flex: 2, paddingLeft: 12, color: C.muted }]}>{m.source}</Text>
            </View>
          ))}
          {!r.backlinks.connected && <Text style={[s.p, { fontSize: 8.5, color: C.muted, marginTop: 6 }]}>Backlink and keyword data is not included in this report (data source not connected). We do not estimate these numbers.</Text>}
          </>)}

        </View>
        <Footer host={r.host} site={site} />
      </Page>


      <Page size="A4" style={[s.page, { paddingTop: 36 }]}>
        <View style={[s.body, { paddingTop: 0 }]}>
          {r.details && (() => {
        const d = r.details!;
        const kv = (rows: [string, string][]) => rows.map(([k, v]) => (
          <View key={k} style={s.row} wrap={false}><Text style={[s.td, { flex: 2, color: C.muted }]}>{k}</Text><Text style={[s.td, { flex: 3 }]}>{v}</Text></View>
        ));
        const yes = (b: boolean) => (b ? 'Yes' : 'No');
        return (
          <View>
              <Text style={[s.h2, { marginTop: 0, fontSize: 16 }]}>Page details</Text>
              <Text style={[s.p, { color: C.muted, marginBottom: 8 }]}>What we measured on {d.technical.finalUrl}</Text>
          <Text style={[s.h2, { marginTop: 4 }]}>Key measurements</Text>
          <View style={s.row}>
            <Text style={[s.th, { flex: 2 }]}>Metric</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Value</Text><Text style={[s.th, { flex: 2, paddingLeft: 12 }]}>Source</Text>
          </View>
          {r.metrics.map((m) => (
            <View key={m.label} style={s.row} wrap={false}>
              <Text style={[s.td, { flex: 2 }]}>{m.label}</Text><Text style={[s.td, { flex: 1, textAlign: 'right', fontFamily: 'Helvetica-Bold' }]}>{m.value}</Text><Text style={[s.td, { flex: 2, paddingLeft: 12, color: C.muted }]}>{m.source}</Text>
            </View>
          ))}
          {!r.backlinks.connected && <Text style={[s.p, { fontSize: 8.5, color: C.muted, marginTop: 6 }]}>Backlink and keyword data is not included in this report (data source not connected). We do not estimate these numbers.</Text>}

              <Text style={[s.h2, { marginTop: 4 }]}>Google search preview</Text>
              <View style={[s.card, { marginBottom: 4 }]}>
                <Text style={{ fontSize: 8.5, color: '#202124' }}>{d.serp.displayUrl}</Text>
                <Text style={{ fontSize: 12.5, color: '#1A0DAB', marginTop: 3 }}>{d.serp.title || '(no title tag)'}</Text>
                <Text style={{ fontSize: 9, color: '#4D5156', marginTop: 3, lineHeight: 1.45 }}>{d.serp.description || '(no meta description: Google will pick text from the page)'}</Text>
              </View>
              <Text style={{ fontSize: 8.5, color: C.muted }}>Title: {d.serp.title.length} characters (best 50–60) · Description: {d.serp.description.length} characters (best 140–160) · Headings: {Object.entries(d.headingCounts).map(([k, v]) => `${k.toUpperCase()} ${v}`).join(', ')}</Text>

              <View style={[s.row, { gap: 16 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.h2}>Most used keywords</Text>
                  <View style={s.row}><Text style={[s.th, { flex: 3 }]}>Keyword</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Times</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Density</Text></View>
                  {d.keywords.slice(0, 10).map((k) => (
                    <View key={k.word} style={s.row} wrap={false}><Text style={[s.td, { flex: 3 }]}>{k.word}</Text><Text style={[s.td, { flex: 1, textAlign: 'right' }]}>{k.count}</Text><Text style={[s.td, { flex: 1, textAlign: 'right' }]}>{k.density}%</Text></View>
                  ))}
                  {d.keywords.length === 0 && <Text style={s.p}>Not enough text to list keywords.</Text>}
                  <Text style={{ fontSize: 8.5, color: C.muted, marginTop: 6 }}>Readability: {d.readability.flesch ?? '–'} ({d.readability.label}) · Avg. sentence {d.readability.avgSentenceWords || '–'} words · Text to HTML {d.textHtmlRatio}%</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.h2}>Links & images</Text>
                  {kv([
                    ['Internal links', String(d.links.internalCount)],
                    ['External links', `${d.links.externalCount} (${d.links.nofollowCount} nofollow)`],
                    ['Broken internal links', `${d.links.broken.length} of ${d.links.checked} tested`],
                    ['Images', `${d.images.total} (${d.images.missingAltCount} without alt text)`],
                    ['Schema types', d.schemaTypes.join(', ') || 'None'],
                    ['Social preview', d.social.ogTitle && d.social.ogImage ? 'og:title and og:image set' : 'Incomplete'],
                  ])}
                </View>
              </View>

              <View style={[s.row, { gap: 16 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.h2}>Technical</Text>
                  {kv([
                    ['HTTP status', String(d.technical.status)],
                    ['HTTPS', yes(d.technical.https)],
                    ['Server response', `${(d.technical.responseMs / 1000).toFixed(1)} s`],
                    ['HTML size', `${d.technical.htmlKb} KB`],
                    ['Compression', d.technical.compression || 'Off'],
                    ['robots.txt', yes(d.technical.robotsTxt)],
                    ['XML sitemap', d.technical.sitemap ? `Yes (${d.technical.sitemap.count} ${d.technical.sitemap.isIndex ? 'sitemaps' : 'URLs'})` : 'No'],
                    ['Canonical', d.technical.canonical ? 'Set' : 'Not set'],
                    ['Language / charset', `${d.technical.lang || '–'} / ${d.technical.charset || '–'}`],
                  ])}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.h2}>Security headers</Text>
                  {kv([
                    ['HSTS', yes(d.security.hsts)],
                    ['Content-Security-Policy', yes(d.security.csp)],
                    ['X-Frame-Options', yes(d.security.xFrameOptions)],
                    ['X-Content-Type-Options', yes(d.security.xContentType)],
                    ['Referrer-Policy', yes(d.security.referrerPolicy)],
                  ])}
                  <Text style={s.h2}>Detected technologies</Text>
                  <Text style={s.p}>{d.tech.join(' · ') || 'No common platform or tracking tag recognised.'}</Text>
                </View>
              </View>

              {r.pagespeed.mobile && (
                <View wrap={false}>
                  <Text style={s.h2}>Speed (Google PageSpeed Insights)</Text>
                  <View style={s.row}><Text style={[s.th, { flex: 2 }]}>Measure</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Mobile</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Desktop</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Target</Text></View>
                  {([
                    ['Performance score', (p: any) => p?.performance ?? '–', '90+'],
                    ['Largest Contentful Paint', (p: any) => (p?.lcpMs != null ? `${(p.lcpMs / 1000).toFixed(1)} s` : '–'), '2.5 s'],
                    ['Total Blocking Time', (p: any) => (p?.tbtMs != null ? `${Math.round(p.tbtMs)} ms` : '–'), '200 ms'],
                    ['Cumulative Layout Shift', (p: any) => (p?.cls != null ? p.cls.toFixed(2) : '–'), '0.1'],
                  ] as [string, (p: any) => string | number, string][]).map(([l, f, t]) => (
                    <View key={l} style={s.row}><Text style={[s.td, { flex: 2 }]}>{l}</Text><Text style={[s.td, { flex: 1, textAlign: 'right' }]}>{f(r.pagespeed.mobile)}</Text><Text style={[s.td, { flex: 1, textAlign: 'right' }]}>{f(r.pagespeed.desktop)}</Text><Text style={[s.td, { flex: 1, textAlign: 'right', color: C.muted }]}>{t}</Text></View>
                  ))}
                </View>
              )}
          </View>
        );
          })()}
          <Text style={[s.h2, { marginTop: r.details ? 22 : 0, fontSize: 16 }]} minPresenceAhead={80}>Issues and how to fix them</Text>
          <Text style={[s.p, { color: C.muted, marginBottom: 8 }]}>{r.counts.fail} errors · {r.counts.warn} warnings · {r.counts.pass} checks passed. Sorted by impact.</Text>
          {issues.map((c) => (
            <View key={c.id} style={[s.card, { marginBottom: 6 }]} wrap={false}>
              <View style={[s.row, { alignItems: 'center' }]}>
                <Text style={{ backgroundColor: badge[c.status].bg, color: badge[c.status].color, fontSize: 7.5, fontFamily: 'Helvetica-Bold', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 6, marginRight: 6 }}>{badge[c.status].label}</Text>
                <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 10.5, flex: 1 }}>{c.title}</Text>
              </View>
              <Text style={[s.p, { fontSize: 9, marginTop: 4 }]}><Text style={{ fontFamily: 'Helvetica-Bold' }}>Found: </Text>{c.found}</Text>
              <Text style={[s.p, { fontSize: 9 }]}><Text style={{ fontFamily: 'Helvetica-Bold' }}>Why it matters: </Text>{c.why}</Text>
              <Text style={[s.p, { fontSize: 9 }]}><Text style={{ fontFamily: 'Helvetica-Bold' }}>Fix: </Text>{c.fix}</Text>
            </View>
          ))}

          {r.backlinks.connected && r.backlinks.keywords && r.backlinks.keywords.length > 0 && (
            <View>
              <Text style={s.h2}>Top ranking keywords ({r.backlinks.locationName})</Text>
              <View style={s.row}><Text style={[s.th, { flex: 3 }]}>Keyword</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Position</Text><Text style={[s.th, { flex: 1, textAlign: 'right' }]}>Searches/mo</Text><Text style={[s.th, { flex: 3, paddingLeft: 10 }]}>URL</Text></View>
              {r.backlinks.keywords.slice(0, 15).map((k, i) => (
                <View key={i} style={s.row} wrap={false}><Text style={[s.td, { flex: 3 }]}>{k.keyword}</Text><Text style={[s.td, { flex: 1, textAlign: 'right' }]}>{k.position}</Text><Text style={[s.td, { flex: 1, textAlign: 'right' }]}>{k.searchVolume?.toLocaleString('en-US') ?? '–'}</Text><Text style={[s.td, { flex: 3, paddingLeft: 10, color: C.blue }]}>{k.url}</Text></View>
              ))}
              <Text style={{ fontSize: 8, color: C.muted, marginTop: 4 }}>Source: DataForSEO. Search volumes are provider estimates.</Text>
            </View>
          )}

          {r.traffic && (
            <View>
              <Text style={s.h2}>Traffic & audience (estimates)</Text>
              {r.traffic.estimates?.connected && !r.traffic.estimates.error && r.traffic.estimates.countries.length > 0 && (
                <View>
                  <View style={s.row}><Text style={[s.th, { flex: 3 }]}>Country</Text><Text style={[s.th, { flex: 2, textAlign: 'right' }]}>Est. search visits/mo</Text><Text style={[s.th, { flex: 2, textAlign: 'right' }]}>Ranking keywords</Text></View>
                  {[...r.traffic.estimates.countries].sort((a, b) => (b.organic || 0) - (a.organic || 0)).map((c) => (
                    <View key={c.code} style={s.row} wrap={false}><Text style={[s.td, { flex: 3 }]}>{c.name}</Text><Text style={[s.td, { flex: 2, textAlign: 'right' }]}>{c.organic != null ? c.organic.toLocaleString('en-US') : '–'}</Text><Text style={[s.td, { flex: 2, textAlign: 'right' }]}>{c.keywords != null ? c.keywords.toLocaleString('en-US') : '–'}</Text></View>
                  ))}
                  <Text style={{ fontSize: 8, color: C.muted, marginTop: 4 }}>Source: DataForSEO Labs. Organic search visits only, estimated from rankings and search volumes.</Text>
                </View>
              )}
              <Text style={[s.p, { fontSize: 9, marginTop: 6 }]}>
                {`Global popularity: ${r.traffic.tranco?.rank ? '#' + r.traffic.tranco.rank.toLocaleString('en-US') + ' (Tranco list)' : 'not in the top 1 million sites (Tranco list)'}. Google real-user data: ${r.traffic.crux ? 'available' : r.traffic.crux === false ? 'not available (too few Chrome visitors)' : 'unknown'}.`}
              </Text>
              <Text style={[s.p, { fontSize: 9 }]}>{r.traffic.markets.length ? 'Likely target markets: ' + r.traffic.markets.map((m) => `${m.name} (${m.signals.join(', ')})`).join('; ') + '.' : 'No clear country signals found on the page.'}</Text>
            </View>
          )}

          <Text style={s.h2}>What is already working ({passed.length})</Text>
          <Text style={[s.p, { fontSize: 9 }]}>{passed.map((c) => c.title).join(' · ')}</Text>

          <View style={[s.card, { marginTop: 14 }]} wrap={false}>
            <Text style={{ fontSize: 8.5, lineHeight: 1.5, color: C.muted }}>
              <Text style={{ fontFamily: 'Helvetica-Bold', color: C.ink }}>About this report. </Text>
              Scores are calculated only from the checks listed. Speed data comes from Google PageSpeed Insights; backlink and keyword data (if shown) from DataForSEO on {date}. Third-party figures are estimates from that provider. This report does not forecast traffic or guarantee rankings.
            </Text>
          </View>
          <View style={{ backgroundColor: C.ink, borderRadius: 8, padding: 14, marginTop: 12 }} wrap={false}>
            <Text style={{ color: '#fff', fontFamily: 'Helvetica-Bold', fontSize: 12 }}>Want us to fix these for you?</Text>
            <Text style={{ color: '#B6BFDC', fontSize: 9.5, marginTop: 3 }}>Book a free strategy call: {site.replace(/^https?:\/\//, '')}/contact · +1 302-520-2346 · +91 92123 89139</Text>
          </View>
        </View>
        <Footer host={r.host} site={site} />
      </Page>
    </Document>
  );
}

function Footer({ host, site }: { host: string; site: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>Dr. Digital Ads · {site.replace(/^https?:\/\//, '')} · {host}</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );
}

export function renderReportPdf(r: AnalysisResult, opts: { reportId: string; preparedFor?: string | null; preparedBy?: string | null }) {
  return renderToBuffer(<ReportDoc r={r} reportId={opts.reportId} preparedFor={opts.preparedFor} preparedBy={opts.preparedBy} />);
}
