import 'server-only';
import path from 'node:path';
import fs from 'node:fs';
import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet, renderToBuffer } from '@react-pdf/renderer';
import type { AnalysisResult, Status } from './analyzer/types';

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
  const site = process.env.PUBLIC_SITE_URL || 'https://drdigitalads.com';
  return (
    <Document title={`SEO report – ${r.host}`} author="Dr. Digital Ads">
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View style={[s.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
            {logo ? <View style={s.logoBox}><Image src={logo} /></View> : <Text style={{ fontSize: 16, color: '#fff', fontFamily: 'Helvetica-Bold' }}>Dr. Digital Ads</Text>}
            <Text style={{ fontSize: 8.5, color: '#B6BFDC', textAlign: 'right' }}>Report ID {reportId}{'\n'}Prepared {date}</Text>
          </View>
          <Text style={s.eyebrow}>SEO ANALYSIS REPORT</Text>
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

          <View style={[s.row, { marginTop: 16, gap: 8 }]}>
            {r.categoryScores.map((c) => (
              <View key={c.category} style={[s.card, { flex: 1 }]}>
                <Text style={{ fontSize: 8.5, color: C.muted }}>{c.label}</Text>
                <Text style={{ fontSize: 18, fontFamily: 'Helvetica-Bold', color: tone(c.score) }}>{c.score ?? '–'}</Text>
              </View>
            ))}
          </View>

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

          {r.quickWins.length > 0 && (
            <View style={{ backgroundColor: C.ink, borderRadius: 8, padding: 14, marginTop: 16 }} wrap={false}>
              <Text style={{ color: '#fff', fontFamily: 'Helvetica-Bold', fontSize: 12, marginBottom: 6 }}>Your top {r.quickWins.length} quick wins</Text>
              {r.quickWins.map((q, i) => (
                <Text key={i} style={{ color: '#DCE3FA', fontSize: 9.5, lineHeight: 1.5, marginTop: 4 }}>{i + 1}. <Text style={{ color: '#fff', fontFamily: 'Helvetica-Bold' }}>{q.title}.</Text> {q.detail}</Text>
              ))}
            </View>
          )}
        </View>
        <Footer host={r.host} site={site} />
      </Page>

      <Page size="A4" style={[s.page, { paddingTop: 36 }]}>
        <View style={[s.body, { paddingTop: 0 }]}>
          <Text style={[s.h2, { marginTop: 0, fontSize: 16 }]}>Issues and how to fix them</Text>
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
            <Text style={{ color: '#B6BFDC', fontSize: 9.5, marginTop: 3 }}>Book a free strategy call: {site.replace(/^https?:\/\//, '')}/contact · +1 213 761 1446 · +91 92123 89139</Text>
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
