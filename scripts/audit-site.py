"""Content audit: crawls every sitemap URL and reports placeholder text, broken links/images and SEO gaps.
Usage: python3 scripts/audit-site.py http://localhost:3468 [sitemap host to rewrite]
"""
import re, sys, json, html, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor

BASE = sys.argv[1].rstrip('/')

def get(url):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'audit'})
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, ''
    except Exception as e:
        return 0, str(e)

st, sm = get(BASE + '/sitemap.xml')
locs = re.findall(r'<loc>([^<]+)</loc>', sm)
paths = sorted({urllib.parse.urlparse(l).path or '/' for l in locs})

PATTERNS = [
    r'lorem', r'ipsum', r'placeholder', r'\bTODO\b', r'\bTBD\b', r'\bFIXME\b', r'\bxxx+\b', r'\[[^\]]{0,40}\]',
    r'\{[a-z_]+\}', r'coming soon', r'example\.(com|org)', r'\bdummy\b', r'\bsample\b', r'john doe', r'jane doe', r'\bacme\b',
    r'555-\d{4}', r'123[- ]456', r'your (company|name|logo|text here)', r'insert ', r'add your', r'replace (this|with)',
    r'\bundefined\b', r'\bnull\b', r'\bNaN\b', r'\[object', r'test (page|content|lead)', r'demo content', r'heading here', r'text here',
    r'213[ .-]?761[ .-]?1446', r'client name', r'company name', r'\$X', r'XX%', r'00000',
]
rx = re.compile('|'.join(PATTERNS), re.I)

def visible(h):
    h = re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>|<noscript[\s\S]*?</noscript>', ' ', h)
    h = re.sub(r'<(input|textarea)[^>]*>', ' ', h)  # form placeholders are fine
    t = re.sub(r'<[^>]+>', ' ', h)
    return re.sub(r'\s+', ' ', html.unescape(t))

results, links, imgs = {}, set(), set()

def audit(p):
    code, h = get(BASE + p)
    issues = []
    if code != 200:
        return p, [f'HTTP {code}'], set(), set()
    text = visible(h)
    for m in rx.finditer(text):
        s = max(0, m.start() - 50); issues.append('text: …' + text[s:m.end() + 50].strip() + '…')
    title = re.search(r'<title>([^<]*)</title>', h); desc = re.search(r'<meta name="description" content="([^"]*)"', h)
    t = html.unescape(title.group(1)) if title else ''
    if not t: issues.append('no <title>')
    elif len(t) > 65: issues.append(f'long title ({len(t)}): {t}')
    if not desc or not desc.group(1).strip(): issues.append('no meta description')
    if len(re.findall(r'<h1[\s>]', h)) != 1: issues.append(f'h1 count = {len(re.findall(r"<h1[\\s>]", h))}')
    if 'og:image' not in h: issues.append('no og:image')
    ls = {a for a in re.findall(r'href="(/[^"#?]*)', h) if not a.startswith('/_next')}
    im = set(re.findall(r'<img[^>]+src="(/[^"]+)"', h)) | set(re.findall(r'url\((/[^)]+)\)', h))
    return p, issues, ls, im

with ThreadPoolExecutor(6) as ex:
    for p, iss, ls, im in ex.map(audit, paths):
        if iss: results[p] = iss
        links |= ls; imgs |= im

def check(u):
    c, _ = get(BASE + u)
    return u, c

broken = []
with ThreadPoolExecutor(8) as ex:
    for u, c in ex.map(check, sorted(links | imgs)):
        if c != 200: broken.append((u, c))

print(f'PAGES {len(paths)}  LINKS+IMAGES checked {len(links | imgs)}')
print(f'PAGES WITH ISSUES {len(results)}')
for p, iss in sorted(results.items()):
    print('\n' + p)
    for i in sorted(set(iss))[:8]: print('   -', i[:220])
print('\nBROKEN LINKS/IMAGES', len(broken))
for u, c in broken: print('  ', c, u)
