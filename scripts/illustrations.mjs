// Generates the on-brand page illustrations in public/illustrations (run: node scripts/illustrations.mjs)
import fs from 'node:fs';
const iconSrc = fs.readFileSync(new URL('../src/cms/Icon.tsx', import.meta.url), 'utf8');
const P = Object.fromEntries([...iconSrc.matchAll(/^\s+(\w+): '([^']+)'/gm)].map((m) => [m[1], m[2]]));
const C = { ink: '#121b45', ink2: '#1d2860', blue: '#3952a5', blue2: '#7c95e8', soft: '#e9edf9', bg: '#f4f6fc', red: '#d91c22', soft_red: '#fde8e9', green: '#1a9a55', soft_green: '#e3f5ea', amber: '#f5b400', soft_amber: '#fdf1dc', line: '#e3e7f3', grey: '#c9d0e4' };
const F = 'Plus Jakarta Sans, Inter, Arial, sans-serif';
const r = (x, y, w, h, rx, fill, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${ex}/>`;
const bar = (x, y, w, fill = C.line, h = 8) => r(x, y, w, h, h / 2, fill);
const t = (x, y, s, size = 13, w = 700, fill = C.ink, ex = '') => `<text x="${x}" y="${y}" font-family="${F}" font-size="${size}" font-weight="${w}" fill="${fill}" ${ex}>${s}</text>`;
const ic = (name, x, y, size = 24, color = C.blue, sw = 2) => `<g transform="translate(${x} ${y}) scale(${size / 24})"><path d="${P[name]}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const circ = (cx, cy, rr, fill, ex = '') => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${fill}" ${ex}/>`;
const stars = (x, y, n = 5, s = 12) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x + i * (s + 3)} ${y}) scale(${s / 24})"><path d="${P.star}" fill="${C.amber}" stroke="${C.amber}" stroke-width="1.5" stroke-linejoin="round"/></g>`).join('');
const spark = (pts, color = C.blue, fillA = true, h = 0) => { const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' '); return (fillA ? `<path d="${d} L${pts.at(-1)[0]} ${h} L${pts[0][0]} ${h} Z" fill="${color}" opacity=".14"/>` : '') + `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`; };
const card = (x, y, w, h, inner, rx = 16) => `<g filter="url(#sh)">${r(x, y, w, h, rx, '#fff')}</g>${inner}`;
const chip = (x, y, w, icon, label, sub, tone = 'blue') => {
  const bg = { blue: C.soft, red: C.soft_red, green: C.soft_green, amber: C.soft_amber }[tone], fg = { blue: C.blue, red: C.red, green: C.green, amber: '#b07800' }[tone];
  return card(x, y, w, 64, circ(x + 32, y + 32, 20, bg) + ic(icon, x + 21, y + 21, 22, fg) + t(x + 62, y + 28, label, 13, 800) + (sub === 'up' ? spark([[x + 62, y + 48], [x + 82, y + 44], [x + 100, y + 46], [x + 120, y + 38], [x + 140, y + 34]], C.green, false) : sub === 'bars' ? [10, 14, 12, 18, 22].map((hh, i) => r(x + 62 + i * 12, y + 52 - hh, 8, hh, 2, i === 4 ? fg : C.grey)).join('') : bar(x + 62, y + 40, w - 84, C.line, 7)));
};
const win = (x = 110, y = 86, w = 420, h = 310, inner = '') => card(x, y, w, h, r(x, y, w, 36, 16, C.bg) + r(x, y + 20, w, 16, 0, C.bg) + circ(x + 20, y + 18, 5, '#ff8a8d') + circ(x + 36, y + 18, 5, '#ffd166') + circ(x + 52, y + 18, 5, '#7ad7a0') + bar(x + 80, y + 13, w - 160, '#fff', 10) + inner, 18);
const frame = (body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 520" role="img" aria-hidden="true">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4e9f9"/><stop offset="1" stop-color="#f6f7fd"/></linearGradient>
<linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3952a5"/><stop offset="1" stop-color="#7c95e8"/></linearGradient>
<linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d91c22"/><stop offset="1" stop-color="#ff7a7d"/></linearGradient>
<linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#121b45"/><stop offset="1" stop-color="#3952a5"/></linearGradient>
<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#b9c3e6"/></pattern>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="12" stdDeviation="14" flood-color="#121b45" flood-opacity=".14"/></filter></defs>
<path d="M320 36c128 0 262 58 280 190 18 128-86 262-252 270C176 504 40 420 36 268 32 128 176 36 320 36z" fill="url(#bg)"/>
<rect x="470" y="380" width="128" height="96" fill="url(#dots)"/><rect x="30" y="40" width="96" height="80" fill="url(#dots)"/>
<circle cx="588" cy="150" r="9" fill="${C.red}"/><circle cx="62" cy="300" r="14" fill="none" stroke="${C.blue}" stroke-width="4"/>
<path d="M560 290h18M569 281v18" stroke="${C.blue}" stroke-width="4" stroke-linecap="round"/>
${body}${extra}</svg>`;
const X = 130, Y = 140; // window content origin

const S = {};
S.seo = frame(win(110, 86, 420, 310,
  r(X, Y, 380, 38, 19, C.bg) + ic('search', X + 14, Y + 8, 22, C.blue) + bar(X + 48, Y + 15, 180, C.grey) +
  r(X - 6, Y + 56, 392, 76, 14, C.soft) + r(X + 6, Y + 70, 34, 22, 8, C.red) + t(X + 13, Y + 86, '#1', 13, 800, '#fff') + bar(X + 52, Y + 72, 190, C.blue, 10) + bar(X + 52, Y + 92, 300) + bar(X + 52, Y + 108, 240) +
  [0, 1].map((i) => bar(X + 6, Y + 152 + i * 56, 170, C.blue2, 9) + bar(X + 6, Y + 170 + i * 56, 330) + bar(X + 6, Y + 185 + i * 56, 260)).join('')),
  chip(26, 330, 210, 'trend', 'Organic traffic', 'up', 'green') + chip(420, 34, 190, 'chart', 'Rankings', 'bars'));
S.local = frame(win(110, 86, 420, 310,
  r(X - 6, Y - 4, 200, 236, 14, '#e4f2ea') + `<path d="M${X - 6} ${Y + 80}h200M${X + 60} ${Y - 4}v236M${X - 6} ${Y + 170}l200-60" stroke="#fff" stroke-width="10"/>` +
  `<g transform="translate(${X + 70} ${Y + 52})"><path d="M24 0C10.7 0 0 10.7 0 24c0 18 24 42 24 42s24-24 24-42C48 10.7 37.3 0 24 0z" fill="${C.red}"/><circle cx="24" cy="23" r="9" fill="#fff"/></g>` +
  r(X + 212, Y - 4, 174, 236, 14, '#fff', `stroke="${C.line}" stroke-width="2"`) + bar(X + 226, Y + 14, 120, C.ink, 10) + stars(X + 226, Y + 34) + bar(X + 226, Y + 62, 140) + bar(X + 226, Y + 78, 110) + r(X + 226, Y + 100, 146, 34, 17, C.blue) + t(X + 262, Y + 122, 'Directions', 12, 700, '#fff') + r(X + 226, Y + 144, 146, 34, 17, C.soft) + t(X + 278, Y + 166, 'Call', 12, 700, C.blue) + bar(X + 226, Y + 196, 120)),
  chip(26, 340, 230, 'star', 'Google reviews', 'bar', 'amber') + chip(430, 34, 180, 'phone', 'Calls', 'bars', 'red'));
S.technical = frame(win(110, 86, 420, 310,
  `<path d="M${X + 30} ${Y + 140}a80 80 0 0 1 160 0" fill="none" stroke="${C.line}" stroke-width="18" stroke-linecap="round"/><path d="M${X + 30} ${Y + 140}a80 80 0 0 1 140 -40" fill="none" stroke="${C.green}" stroke-width="18" stroke-linecap="round"/>` +
  `<path d="M${X + 110} ${Y + 140}L${X + 160} ${Y + 92}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` + circ(X + 110, Y + 140, 10, C.ink) + t(X + 76, Y + 184, 'Page speed', 14, 800) +
  r(X + 236, Y, 150, 220, 14, C.ink) + [[16, 70, C.blue2], [30, 90, C.grey], [30, 60, C.red], [16, 50, C.blue2], [30, 100, C.grey], [44, 70, '#7ad7a0'], [30, 60, C.grey], [16, 40, C.blue2]].map(([dx, w, c], i) => bar(X + 236 + dx, Y + 20 + i * 24, w, c, 8)).join('')),
  chip(26, 336, 236, 'bolt', 'Core Web Vitals', 'up', 'green') + chip(430, 30, 180, 'shield', 'Schema', 'bar'));
S.ai = frame(win(110, 86, 420, 310,
  r(X + 150, Y, 230, 46, 18, C.blue) + bar(X + 168, Y + 14, 180, '#ffffff', 8) + bar(X + 168, Y + 28, 120, '#c8d3f7', 7) +
  circ(X + 18, Y + 82, 18, 'url(#g2)') + ic('sparkle', X + 7, Y + 71, 22, '#fff') + r(X + 46, Y + 62, 300, 110, 18, C.bg) + bar(X + 64, Y + 80, 240, C.ink, 9) + bar(X + 64, Y + 100, 260) + bar(X + 64, Y + 116, 220) + bar(X + 64, Y + 132, 250) +
  r(X + 64, Y + 148, 80, 16, 8, C.soft) + r(X + 150, Y + 148, 70, 16, 8, C.soft) + r(X + 46, Y + 186, 334, 36, 18, '#fff', `stroke="${C.line}" stroke-width="2"`) + bar(X + 64, Y + 200, 160, C.grey)),
  chip(26, 340, 220, 'link', 'Cited as a source', 'bar', 'red') + chip(430, 30, 180, 'sparkle', 'AI answers', 'bars'));
S.ads = frame(win(110, 86, 420, 310,
  r(X, Y, 380, 34, 17, C.bg) + ic('search', X + 12, Y + 6, 22, C.blue) + bar(X + 46, Y + 13, 150, C.grey) +
  r(X - 6, Y + 48, 392, 78, 14, C.soft_amber) + r(X + 6, Y + 62, 30, 18, 5, C.ink) + t(X + 12, Y + 76, 'Ad', 11, 800, '#fff') + bar(X + 46, Y + 66, 200, C.blue, 10) + bar(X + 6, Y + 90, 330) + bar(X + 6, Y + 106, 250) +
  [40, 62, 54, 84, 76, 110, 130].map((h, i) => r(X + 10 + i * 52, Y + 226 - h, 34, h, 8, i === 6 ? 'url(#g2)' : i > 3 ? C.blue : C.blue2)).join('')),
  chip(26, 334, 220, 'dollar', 'Conversions', 'up', 'green') + chip(430, 30, 180, 'bolt', 'Clicks', 'bars', 'red') + `<path d="M470 300l34 84 12-34 34-12z" fill="${C.ink}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`);
S.social = frame(card(220, 40, 200, 420, r(234, 56, 172, 388, 20, C.bg) + r(290, 64, 60, 8, 4, C.grey) + circ(258, 96, 14, 'url(#g2)') + bar(280, 88, 80, C.ink, 8) + bar(280, 102, 50) + r(244, 122, 152, 150, 14, 'url(#g1)') + circ(290, 170, 18, '#ffffff55') + `<path d="M244 250l50-46 40 34 30-22 32 30v12c0 8-6 14-14 14H258c-8 0-14-6-14-14z" fill="#ffffff44"/>` + ic('chat', 286, 286, 20, C.ink) + `<g transform="translate(250 286) scale(.85)"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="${C.red}"/></g>` + bar(250, 320, 130) + bar(250, 336, 100) + r(244, 360, 152, 70, 14, '#fff') + circ(266, 382, 10, C.soft) + bar(284, 378, 90) + bar(256, 404, 120)
  , 30), chip(30, 120, 190, 'users', 'Followers', 'up', 'green') + chip(436, 330, 180, 'chat', 'Engagement', 'bars', 'red') + chip(420, 70, 180, 'eye', 'Reach', 'bar'));
S.web = frame(win(110, 86, 420, 310,
  r(X, Y, 380, 120, 14, 'url(#g3)') + bar(X + 22, Y + 28, 170, '#fff', 12) + bar(X + 22, Y + 50, 130, '#9fb0e6', 8) + r(X + 22, Y + 74, 90, 28, 14, C.red) + r(X + 236, Y + 18, 124, 84, 12, '#ffffff22') + circ(X + 298, Y + 60, 24, '#ffffff33') +
  [0, 1, 2].map((i) => r(X + i * 130, Y + 136, 118, 90, 12, C.bg) + circ(X + i * 130 + 24, Y + 160, 12, i === 1 ? C.soft_red : C.soft) + bar(X + i * 130 + 14, Y + 184, 80, C.ink, 8) + bar(X + i * 130 + 14, Y + 200, 90)).join('')),
  chip(26, 340, 210, 'mobile', 'Mobile-first', 'bar', 'green') + card(450, 28, 140, 64, t(476, 70, '&lt;/&gt;', 28, 800, C.blue) + bar(536, 52, 36, C.line) + bar(536, 66, 24, C.line)));
S.ecommerce = frame(win(110, 86, 420, 310,
  [0, 1, 2].map((i) => r(X + i * 128, Y, 116, 226, 14, C.bg) + r(X + i * 128 + 10, Y + 10, 96, 104, 10, ['url(#g1)', 'url(#g2)', 'url(#g3)'][i]) + circ(X + i * 128 + 58, Y + 62, 22, '#ffffff33') + bar(X + i * 128 + 10, Y + 128, 84, C.ink, 8) + stars(X + i * 128 + 10, Y + 144, 5, 10) + bar(X + i * 128 + 10, Y + 168, 46, C.blue, 10) + r(X + i * 128 + 10, Y + 190, 96, 26, 13, i === 1 ? C.red : C.ink)).join('')),
  chip(26, 340, 210, 'trend', 'Revenue', 'up', 'green') + chip(440, 28, 170, 'cart', 'Add to cart', 'bar', 'red'));
S.cro = frame(win(110, 86, 420, 310,
  [0, 1].map((i) => r(X + i * 196, Y, 184, 226, 14, i ? C.soft_green : C.bg) + r(X + i * 196 + 14, Y + 14, 34, 22, 8, i ? C.green : C.grey) + t(X + i * 196 + 25, Y + 30, i ? 'B' : 'A', 13, 800, '#fff') + bar(X + i * 196 + 14, Y + 52, 140, C.ink, 9) + bar(X + i * 196 + 14, Y + 70, 150) + bar(X + i * 196 + 14, Y + 84, 120) + r(X + i * 196 + 14, Y + 104, 156, 60, 10, i ? 'url(#g1)' : C.grey) + r(X + i * 196 + 14, Y + 178, i ? 120 : 90, 30, 15, i ? C.red : '#aab3cf')).join('') +
  circ(X + 358, Y + 10, 16, C.green) + ic('check', X + 349, Y + 1, 18, '#fff', 3)),
  chip(26, 340, 236, 'trend', 'Conversion rate', 'up', 'green') + chip(440, 28, 170, 'eye', 'User tests', 'bar'));
S.content = frame(card(150, 50, 300, 400, bar(180, 84, 200, C.ink, 14) + bar(180, 108, 150, C.ink, 14) + bar(180, 140, 240) + bar(180, 156, 220) + bar(180, 172, 230) + r(180, 196, 240, 110, 12, 'url(#g1)') + circ(230, 236, 16, '#ffffff44') + `<path d="M180 290l60-46 50 36 40-28 50 40v8c0 6-6 12-12 12H192c-6 0-12-6-12-12z" fill="#ffffff33"/>` + bar(180, 326, 236) + bar(180, 342, 210) + bar(180, 358, 228) + bar(180, 380, 160) + bar(180, 404, 120, C.blue, 9), 18) +
  `<g transform="translate(410 250) rotate(35)">${r(0, 0, 26, 150, 6, C.red)}${r(0, 0, 26, 26, 6, C.ink)}<path d="M0 150l13 28 13-28z" fill="#f3c9a5"/><path d="M8 168l5 10 5-10z" fill="${C.ink}"/></g>`,
  chip(24, 320, 200, 'search', 'Keywords', 'bars') + chip(440, 40, 170, 'check', 'Published', 'bar', 'green'));
S.video = frame(win(110, 86, 420, 310,
  r(X, Y, 380, 190, 14, 'url(#g3)') + circ(X + 190, Y + 92, 36, C.red) + `<path d="M${X + 180} ${Y + 74}l30 18-30 18z" fill="#fff"/>` + bar(X + 16, Y + 168, 348, '#ffffff33', 6) + bar(X + 16, Y + 168, 150, C.red, 6) + circ(X + 166, Y + 171, 8, '#fff') + bar(X, Y + 206, 220, C.ink, 10) + bar(X, Y + 224, 160)),
  chip(26, 340, 200, 'eye', 'Views', 'up', 'green') + chip(440, 30, 170, 'clock', 'Watch time', 'bars', 'red'));
S.reviews = frame([0, 1, 2].map((i) => card(130 + (i % 2) * 70, 70 + i * 120, 340, 104, circ(170 + (i % 2) * 70, 108 + i * 120, 22, [C.soft, C.soft_red, C.soft_green][i]) + t(160 + (i % 2) * 70, 114 + i * 120, ['R', 'A', 'S'][i], 16, 800, [C.blue, C.red, C.green][i]) + stars(204 + (i % 2) * 70, 90 + i * 120, 5, 13) + bar(204 + (i % 2) * 70, 116 + i * 120, 230) + bar(204 + (i % 2) * 70, 132 + i * 120, 180), 18)).join(''),
  card(470, 50, 130, 120, ic('star', 504, 66, 60, C.amber, 2.2) + bar(500, 140, 70, C.line)) + chip(20, 380, 200, 'shield', 'Brand trust', 'up', 'green'));
S.email = frame(card(120, 120, 330, 250, `<path d="M120 150l165 118 165-118" fill="none" stroke="${C.line}" stroke-width="4"/>` + r(150, 210, 0, 0, 0, '#fff') + `<path d="M138 138h294a0 0 0 0 1 0 0L285 250z" fill="url(#g1)" opacity=".9"/>` + bar(170, 290, 230) + bar(170, 308, 200) + r(170, 326, 120, 28, 14, C.red), 20) +
  card(390, 60, 210, 96, circ(424, 108, 22, '#25d366') + ic('chat', 412, 96, 24, '#fff') + bar(458, 92, 120, C.ink, 9) + bar(458, 110, 100) + bar(458, 126, 80)) ,
  chip(30, 380, 220, 'bolt', 'Automated flows', 'bar', 'amber') + chip(420, 370, 190, 'mail', 'Open rate', 'up', 'green'));
S.analytics = frame(win(110, 86, 420, 310,
  [0, 1, 2].map((i) => r(X + i * 128, Y, 116, 60, 12, C.bg) + bar(X + i * 128 + 12, Y + 14, 60, C.grey, 7) + bar(X + i * 128 + 12, Y + 32, 80, [C.blue, C.red, C.green][i], 12)).join('') +
  r(X, Y + 74, 236, 152, 12, C.bg) + spark([[X + 14, Y + 200], [X + 50, Y + 184], [X + 86, Y + 190], [X + 122, Y + 160], [X + 158, Y + 150], [X + 194, Y + 118], [X + 222, Y + 104]], C.blue, true, Y + 214) +
  r(X + 248, Y + 74, 132, 152, 12, C.bg) + `<circle cx="${X + 314}" cy="${Y + 150}" r="44" fill="none" stroke="${C.line}" stroke-width="18"/><circle cx="${X + 314}" cy="${Y + 150}" r="44" fill="none" stroke="${C.blue}" stroke-width="18" stroke-dasharray="160 400" transform="rotate(-90 ${X + 314} ${Y + 150})"/><circle cx="${X + 314}" cy="${Y + 150}" r="44" fill="none" stroke="${C.red}" stroke-width="18" stroke-dasharray="60 400" stroke-dashoffset="-160" transform="rotate(-90 ${X + 314} ${Y + 150})"/>`),
  chip(26, 340, 220, 'check', 'Tracking verified', 'bar', 'green') + chip(440, 28, 170, 'chart', 'Reports', 'bars'));
S.leads = frame(card(130, 70, 380, 330, [[0, 300, 'url(#g3)'], [1, 240, C.blue], [2, 180, C.blue2], [3, 120, 'url(#g2)']].map(([i, w, c]) => `<path d="M${320 - w / 2} ${100 + i * 70}h${w}l-${(w - (w - 60)) / 2} 58h-${w - 60}z" fill="${c}"/>`).join('') + [0, 1, 2, 3].map((i) => bar(296, 125 + i * 70, 48, '#ffffff88', 8)).join(''), 20),
  chip(20, 380, 190, 'users', 'Qualified leads', 'up', 'green') + chip(440, 40, 170, 'mail', 'Enquiries', 'bars', 'red'));
S.marketplace = frame(win(110, 86, 420, 310,
  r(X, Y, 160, 200, 14, 'url(#g1)') + `<g transform="translate(${X + 40} ${Y + 50})"><path d="M40 0l40 20v50l-40 20L0 70V20z" fill="#e7b77c"/><path d="M40 40l40-20M40 40L0 20M40 40v50" stroke="#c98d4a" stroke-width="3" fill="none"/></g>` +
  bar(X + 180, Y + 4, 180, C.ink, 12) + bar(X + 180, Y + 26, 140, C.ink, 12) + stars(X + 180, Y + 50, 5, 13) + bar(X + 180, Y + 80, 70, C.red, 14) + bar(X + 180, Y + 108, 190) + bar(X + 180, Y + 124, 170) + bar(X + 180, Y + 140, 150) + r(X + 180, Y + 166, 200, 34, 17, C.amber) + bar(X + 240, Y + 179, 80, '#ffffffaa', 8)),
  `<g transform="translate(40 330)"><path d="M60 0l60 30v74l-60 30L0 104V30z" fill="#e7b77c"/><path d="M60 60l60-30M60 60L0 30M60 60v74" stroke="#c98d4a" stroke-width="3" fill="none"/>${r(46, 4, 28, 50, 4, '#f3d2a6', 'transform="skewY(26)"')}</g>` + chip(440, 30, 170, 'trend', 'Sales', 'up', 'green') + chip(400, 400, 210, 'cart', 'Orders', 'bars', 'red'));
const dots = []; for (let x = 0; x < 34; x++) for (let y = 0; y < 18; y++) { const nx = x / 34, ny = y / 18; const land = (nx > .08 && nx < .3 && ny > .15 && ny < .55) || (nx > .18 && nx < .32 && ny > .55 && ny < .95) || (nx > .44 && nx < .56 && ny > .12 && ny < .42) || (nx > .46 && nx < .6 && ny > .42 && ny < .85) || (nx > .56 && nx < .86 && ny > .12 && ny < .55) || (nx > .78 && nx < .92 && ny > .66 && ny < .88); if (land) dots.push(circ(120 + x * 12, 150 + y * 12, 3.6, C.blue2)); }
const pin = (x, y, c = C.red) => `<g transform="translate(${x - 14} ${y - 38})"><path d="M14 0C6.3 0 0 6.3 0 14c0 10.5 14 24 14 24s14-13.5 14-24C28 6.3 21.7 0 14 0z" fill="${c}"/><circle cx="14" cy="13" r="5" fill="#fff"/></g>`;
S.globe = frame(card(100, 110, 440, 290, dots.join('') + pin(228, 210) + pin(395, 230) + pin(408, 214, C.blue) + pin(150, 200, C.blue) + pin(480, 330, C.blue) + `<path d="M228 204 Q310 150 395 224" fill="none" stroke="${C.ink}" stroke-width="2" stroke-dasharray="6 6"/>`, 22),
  chip(30, 40, 200, 'map', 'Local markets', 'bar', 'red') + chip(420, 420, 190, 'clock', 'Time zones', 'bars'));
S.industry = frame([[150, 150, 70, 250, 'url(#g3)'], [228, 90, 90, 310, 'url(#g1)'], [326, 180, 70, 220, C.ink2], [404, 130, 86, 270, C.blue]].map(([x, y, w, h, c]) => r(x, y, w, h, 10, c) + Array.from({ length: Math.floor((h - 30) / 30) }, (_, k) => [0, 1].map((j) => r(x + 14 + j * (w - 42) / 1, y + 20 + k * 30, 14, 14, 3, (k + j) % 3 ? '#ffffff33' : '#ffd166')).join('')).join('')).join('') + r(110, 396, 420, 12, 6, C.grey),
  chip(20, 80, 200, 'users', 'Your customers', 'bar', 'red') + chip(430, 300, 190, 'chart', 'Growth plan', 'up', 'green'));
S.academy = frame(`<g filter="url(#sh)">${r(130, 110, 380, 240, 16, C.ink)}</g>` + r(144, 124, 352, 212, 8, '#fff') + r(156, 136, 210, 130, 10, 'url(#g1)') + circ(261, 201, 26, '#ffffffdd') + `<path d="M253 188l22 13-22 13z" fill="${C.blue}"/>` + bar(156, 280, 180, C.ink, 9) + bar(156, 298, 130) + [0, 1, 2, 3].map((i) => r(380, 136 + i * 46, 104, 36, 8, i === 0 ? C.soft_red : C.bg) + circ(394, 154 + i * 46, 6, i === 0 ? C.red : C.grey) + bar(406, 150 + i * 46, 66)).join('') + `<path d="M96 350h448l-30 26H126z" fill="${C.grey}"/>` +
  `<g transform="translate(440 40)"><path d="M70 0l70 30-70 30L0 30z" fill="${C.ink}"/><path d="M30 46v26c0 10 18 18 40 18s40-8 40-18V46l-40 16z" fill="${C.ink2}"/><path d="M128 36v40" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>${circ(128, 80, 7, C.red)}</g>`,
  chip(24, 410, 230, 'check', 'Live projects', 'bar', 'green'));
S.team = frame(card(170, 70, 300, 360, bar(200, 104, 150, C.ink, 12) + [0, 1, 2, 3, 4].map((i) => circ(212, 150 + i * 50, 13, i < 4 ? C.green : C.line) + (i < 4 ? ic('check', 204, 142 + i * 50, 16, '#fff', 3) : '') + bar(236, 146 + i * 50, 180 - (i % 2) * 40)).join(''), 20) +
  [[110, 110, C.soft, C.blue], [520, 220, C.soft_red, C.red], [120, 330, C.soft_green, C.green]].map(([x, y, b, f]) => card(x - 44, y - 44, 88, 88, circ(x, y - 8, 16, f) + `<path d="M${x - 26} ${y + 30}c0-16 12-24 26-24s26 8 26 24" fill="${f}"/>`, 44)).join(''),
  chip(400, 400, 220, 'clock', '24h analysis', 'bar', 'red') + chip(410, 40, 200, 'users', 'One account manager', 'bar'));
S.process = frame([0, 1, 2, 3].map((i) => { const x = 130 + i * 128, y = i % 2 ? 300 : 190; return (i < 3 ? `<path d="M${x} ${y}C${x + 60} ${y} ${x + 68} ${i % 2 ? 190 : 300} ${x + 128} ${i % 2 ? 190 : 300}" fill="none" stroke="${C.grey}" stroke-width="4" stroke-dasharray="8 8"/>` : '') + card(x - 50, y - 50, 100, 100, circ(x, y - 6, 26, ['url(#g1)', 'url(#g2)', 'url(#g3)', C.green][i]) + t(x - 8, y + 1, String(i + 1), 20, 800, '#fff') + bar(x - 26, y + 30, 52), 22); }).join(''),
  chip(30, 50, 190, 'search', 'Audit', 'bar') + chip(420, 420, 190, 'chart', 'Report', 'bars', 'green'));

S.design = frame(win(110, 86, 420, 310,
  r(X, Y, 250, 226, 12, C.bg) + r(X + 26, Y + 24, 198, 120, 10, 'url(#g1)') + circ(X + 80, Y + 70, 22, '#ffffff55') + `<path d="M${X + 26} ${Y + 128}l60-44 46 32 36-24 56 42v6c0 6-4 10-10 10H${X + 36}c-6 0-10-4-10-10z" fill="#ffffff44"/>` +
  bar(X + 26, Y + 160, 150, C.ink, 10) + bar(X + 26, Y + 180, 110) + r(X + 26, Y + 198, 80, 18, 9, C.red) +
  `<path d="M${X + 60} ${Y + 40}C${X + 130} ${Y - 10} ${X + 200} ${Y + 90} ${X + 230} ${Y + 30}" fill="none" stroke="${C.red}" stroke-width="3"/>` + [[X + 60, Y + 40], [X + 230, Y + 30]].map(([x, y]) => r(x - 6, y - 6, 12, 12, 2, '#fff', `stroke="${C.red}" stroke-width="3"`)).join('') +
  r(X + 266, Y, 114, 226, 12, '#fff', `stroke="${C.line}" stroke-width="2"`) + t(X + 280, Y + 26, 'Layers', 12, 800) + [0, 1, 2, 3].map((i) => r(X + 278, Y + 40 + i * 30, 90, 22, 6, i === 1 ? C.soft : C.bg) + r(X + 284, Y + 46 + i * 30, 10, 10, 2, [C.blue, C.red, C.amber, C.green][i]) + bar(X + 300, Y + 47 + i * 30, 56, C.grey, 7)).join('') +
  t(X + 280, Y + 184, 'Colours', 12, 800) + [C.ink, C.blue, C.red, C.amber].map((c, i) => circ(X + 290 + i * 24, Y + 204, 9, c)).join('')),
  chip(26, 340, 210, 'star', 'Brand identity', 'bar', 'red') + chip(430, 30, 180, 'pen', 'Ad creatives', 'bars'));
S.pr = frame(card(130, 70, 340, 360, t(158, 108, 'THE DAILY NEWS', 15, 800, C.ink, 'letter-spacing="2"') + `<path d="M158 122h284" stroke="${C.ink}" stroke-width="2"/>` +
  bar(158, 142, 260, C.ink, 14) + bar(158, 166, 200, C.ink, 14) + r(158, 194, 140, 100, 10, 'url(#g1)') + circ(200, 230, 14, '#ffffff55') + `<path d="M158 282l40-30 30 22 28-18 42 26v6c0 4-4 8-8 8H166c-4 0-8-4-8-8z" fill="#ffffff44"/>` +
  [0, 1, 2, 3, 4, 5].map((i) => bar(312, 198 + i * 16, 106 - (i % 3) * 14)).join('') + [0, 1, 2, 3].map((i) => bar(158, 312 + i * 16, 260 - (i % 2) * 40)).join('') + r(158, 384, 90, 22, 11, C.soft_red) + t(170, 399, 'FEATURED', 10, 800, C.red), 18) +
  `<g transform="translate(420 250) rotate(-14)"><path d="M0 30l90-40v120L0 70z" fill="url(#g2)"/>${r(-34, 26, 40, 48, 8, C.ink)}<path d="M-20 74l10 40h18l-6-40z" fill="${C.ink2}"/><path d="M104 20c18 10 18 50 0 60" fill="none" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/><path d="M118 6c30 20 30 78 0 98" fill="none" stroke="${C.red}" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>`,
  chip(24, 340, 210, 'eye', 'Media coverage', 'bar') + chip(420, 40, 190, 'chat', 'Mentions', 'up', 'green'));

fs.mkdirSync(new URL('../public/illustrations/', import.meta.url), { recursive: true });
for (const [k, v] of Object.entries(S)) fs.writeFileSync(new URL(`../public/illustrations/${k}.svg`, import.meta.url), v.replace(/\n/g, ''));
console.log(Object.keys(S).join(' '));
