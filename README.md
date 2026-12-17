# Dr. Digital Ads – Website, CMS, SEO Analyzer & Client Portal

A Next.js 15 app with three parts:

1. **Free SEO Analyzer** (`/seo-analyzer`) – anyone can check a website. Sales staff use the same tool and can save a report to a client and download a branded PDF.
2. **Client portal** (`/dashboard`) – clients sign in to see monthly reports, keyword rankings, charts, and a month-to-month comparison.
3. **Team panel** (`/admin`) – the team adds clients, creates client logins, uploads monthly PDF reports with key numbers and ranking CSVs, and sees leads from the analyzer.

## No guessed numbers

- Every number in an analyzer report comes from a check we ran on the page, from **Google PageSpeed Insights**, or from **DataForSEO**, and the report names the source next to each number.
- If a data source is unavailable, that section is left out and the report says so. Nothing is estimated.
- The score is calculated only from the checks that were actually run. Without PageSpeed data, speed is shown as "Not measured" and is not scored.
- Reports never forecast traffic or promise rankings.
- Suggestions use the client's own facts, e.g. "14 images over 200 KB", "Title is 74 characters", "/old-page returns 404", followed by why it matters and how to fix it.
- On the client dashboard, every number comes from reports the team uploaded. If a month has no value, the dashboard shows "Not reported" instead of a calculation.

## What the analyzer checks (about 30 checks)

| Area | Checks |
|---|---|
| Technical | HTTP status, HTTPS, HTTP→HTTPS redirect, redirect chains, noindex, robots.txt, XML sitemap (+ URL count), canonical, `lang`, broken internal links (up to 25 tested), mixed content |
| On-page | Title (length), meta description (length), H1 count, H2s, image alt text, internal links, Open Graph tags, keyword in title/H1/description |
| Content & AI readiness | Word count, JSON-LD schema types, business identity schema, FAQ content, clickable phone/email, llms.txt (info only) |
| Speed & mobile | Viewport, server response time, HTML size, and from PageSpeed: mobile/desktop scores, LCP, CLS, TBT, top savings |
| Backlinks & keywords (optional) | Domain Rank, backlinks, referring domains, ranking keywords (top 20) – needs DataForSEO |

## Setup

Requirements: Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local      # then edit the values
npm run build
npm start                       # runs on port 3000
```

Then open **`/setup`** once to create the first admin account. The page switches itself off as soon as any account exists.

### Environment variables (see `.env.example`)

| Variable | Purpose |
|---|---|
| `SESSION_SECRET` | **Required.** At least 32 random characters, used to sign logins. Generate one with `openssl rand -hex 32`. |
| `DATABASE_URL` | PostgreSQL URL for production. If empty, a built-in database is stored in `./data/db`, which is fine for a single server. |
| `PAGESPEED_API_KEY` | Free Google key. Without it, Google allows only a small daily quota. |
| `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` | Optional, paid per use. Turns on backlinks and ranking keywords. |
| `STORAGE_DIR` | Folder for uploaded PDFs. It must persist between deploys. |
| `PUBLIC_SITE_URL` | Main website address, used for links and in the PDF. |

### Hostinger (Node.js hosting)

This repo deploys to Hostinger as a **Node.js website** from GitHub (`main` branch, auto-deploy on push). Build: `npm run build`, start: `next start`, Node 22.

Set these in hPanel → Websites → Manage → Node.js → **Environment variables** (never in Git):

| Variable | Value |
|---|---|
| `SESSION_SECRET` | long random string (48+ characters) |
| `SETUP_TOKEN` | random code (16+ characters); type it on `/setup` once to create the first admin |
| `DATA_DIR` | `~/dda-data` – keeps the database and uploads in your home folder so they survive every redeploy |
| `PUBLIC_SITE_URL` | `https://your-domain` |
| `PAGESPEED_API_KEY`, `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` | optional SEO data sources |

Do not use Hostinger's MySQL "set up database" option for this app: it writes a MySQL `DATABASE_URL`, and this app uses its built-in database in `DATA_DIR` (or a PostgreSQL URL).

### Hosting

- **VPS (recommended):** for example DigitalOcean, AWS Lightsail or Hostinger VPS. Run `npm start` behind Nginx with HTTPS, and keep `./data` on the server disk. Use PM2 or systemd to keep it running.
- **Vercel / serverless:** set `DATABASE_URL` to a hosted Postgres such as Neon or Supabase. Uploaded files need persistent storage, so either swap `src/lib/storage.ts` for S3/R2 or use a VPS. The analyzer route needs up to 120 s, so use a Pro plan.
- **Subdomain or same domain:** host this as `tools.drdigitalads.com`, or proxy `/seo-analyzer`, `/login`, `/dashboard` and `/admin` from the main site.

## Using it

**Team (admin / staff)**
1. Go to `/admin`, then **Add a client**. You can also create the client's login at the same time.
2. Open the client and use **Upload monthly report**: pick the month, attach the PDF, fill in the key numbers (sessions, keywords in top 10, average position, DR, referring domains, leads, mobile speed) and optionally attach a rankings CSV (`keyword, position, search_volume, url`; a template is linked on the form). Uploading the same month again updates that report.
3. Use **View client dashboard** to see exactly what the client sees.
4. In the **SEO Analyzer**, run a check and use **Team tools → Save to client** plus **Prepared for**. The PDF then shows "Prepared by <your name>", and the report appears in the client's dashboard under *SEO analyzer reports*.
5. Go to **Leads** to see visitors who asked for the detailed report (promise: within 24 hours).

**Clients** sign in at `/login` and see Overview (KPIs vs last month + trend chart + highlights + PDF), Rankings (with change vs last month), Reports (all PDFs), Compare (any two months, biggest gains/drops) and SEO analyzer reports.

## Managing the website (no developer needed)

Everything on the public website is edited in the team panel under **Website** (`/admin/site`). Changes go live as soon as you click Save.

| Menu | What you can do |
|---|---|
| **Pages** | Edit any page: text, images, buttons, FAQs, stats, testimonials, logos. Add, reorder (↑ ↓), duplicate, hide or delete sections. Create new pages or new service pages (start from a copy of a service layout). Draft / publish. |
| **Blog posts** | Write posts with a simple editor (bold, headings, lists, links, images, YouTube). Cover image, category, author, featured post, scheduled publish date. |
| **Media library** | Upload images (drag and drop), set alt text, copy links, delete. Every image field on pages and posts can pick from here. |
| **Logo, contact & menus** | Logo, favicon, phone numbers, emails, office addresses, social links, header menu, header button, footer columns and footer text. |
| **SEO settings** | Site URL, title template, default description and share image, Google / Bing verification codes, extra robots.txt rules, and a checklist of pages missing SEO titles or descriptions. |
| **Redirects** | 301/302 redirects from old URLs (use these when moving from the old WordPress site). Renaming a page or post adds a redirect automatically. |
| **Header & footer code** (admins only) | Paste Google Analytics, Tag Manager, Meta Pixel, Clarity, Hotjar, chat widgets, verification tags. Added to every public page, never to the admin or client portal. |

**Per-page SEO:** each page and post has an SEO tab with a Google preview, character counters, focus keywords, social share image, canonical URL and a "hide from Google" (noindex) switch.

**Automatic SEO:** `/sitemap.xml` and `/robots.txt` update themselves; pages output canonical tags, Open Graph / Twitter tags, and JSON-LD (Organization, Service, FAQ, BlogPosting, Breadcrumb).

**Roles:** staff can edit pages, posts, media, settings and redirects. Only admins can delete pages, edit tracking code and add "Custom HTML" sections.

**First run:** the database is filled with the full Dr. Digital Ads website (home, services, 8 service pages, about, portfolio, contact, blog with 7 posts, privacy policy). Edit from there.

**Moving from the old site:** add redirects for old URLs that changed (for example `/seo-services/` → `/services/seo`), then submit `/sitemap.xml` in Google Search Console.

## Security notes

- Passwords are hashed with bcrypt. Sessions use signed, httpOnly cookies that last 7 days.
- There are three roles: `admin`, `staff` and `client`. A client can only see their own data and files, and every page and download checks this on the server.
- The analyzer refuses private and internal addresses (SSRF protection), allows only ports 80/443, limits page size, and checks every redirect.
- Rate limits: 5 free analyses per hour per IP (team members are unlimited) and 10 login attempts per 15 minutes. The limits are kept in memory, so use Redis for them if you run several servers.
- `ALLOW_PRIVATE_HOSTS=true` is only for local testing and is ignored in production.

## Project structure

```
src/lib/analyzer/     checks, PageSpeed + DataForSEO clients, scoring
src/lib/pdf.tsx       branded PDF report (@react-pdf/renderer)
src/lib/db.ts         Postgres / PGlite + schema (auto-created on start)
src/lib/auth.ts       sessions, roles, password hashing
src/app/seo-analyzer  public analyzer + report page
src/app/dashboard     client portal
src/app/admin         team panel (clients, uploads, leads, team)
```
