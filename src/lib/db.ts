import 'server-only';
import path from 'node:path';
import fs from 'node:fs';
import { dataDir } from './paths';

/**
 * Tiny database layer with plain parameterized SQL.
 * - DATABASE_URL set  -> PostgreSQL via `pg`
 * - DATABASE_URL not a postgres:// URL -> embedded PGlite (real Postgres in WASM) stored in DATA_DIR/db (default ./data/db)
 * Both speak the same SQL, so the schema below works for both.
 */
type Row = Record<string, any>;
interface Db {
  query<T = Row>(text: string, params?: unknown[]): Promise<T[]>;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  website TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','staff','client')),
  client_id TEXT REFERENCES clients(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS monthly_reports (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  title TEXT NOT NULL,
  pdf_path TEXT,
  pdf_name TEXT,
  highlights TEXT,
  metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  uploaded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (client_id, month)
);
CREATE TABLE IF NOT EXISTS report_files (
  id TEXT PRIMARY KEY,
  report_id TEXT NOT NULL REFERENCES monthly_reports(id) ON DELETE CASCADE,
  path TEXT NOT NULL,
  name TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS report_files_report_idx ON report_files(report_id);
CREATE TABLE IF NOT EXISTS rankings (
  id BIGSERIAL PRIMARY KEY,
  report_id TEXT NOT NULL REFERENCES monthly_reports(id) ON DELETE CASCADE,
  keyword TEXT NOT NULL,
  position INTEGER,
  search_volume INTEGER,
  url TEXT
);
CREATE INDEX IF NOT EXISTS rankings_report_idx ON rankings(report_id);
CREATE TABLE IF NOT EXISTS analyses (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  host TEXT NOT NULL,
  score INTEGER NOT NULL,
  data JSONB NOT NULL,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  client_id TEXT REFERENCES clients(id) ON DELETE SET NULL,
  prepared_for TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS analyses_client_idx ON analyses(client_id);
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  analysis_id TEXT REFERENCES analyses(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  website TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'analyzer';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS message TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS service TEXT;
CREATE TABLE IF NOT EXISTS pages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL DEFAULT 'page',
  title TEXT NOT NULL,
  sections JSONB NOT NULL DEFAULT '[]'::jsonb,
  seo JSONB NOT NULL DEFAULT '{}'::jsonb,
  card JSONB NOT NULL DEFAULT '{}'::jsonb,
  published BOOLEAN NOT NULL DEFAULT true,
  sort INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT,
  category TEXT,
  cover TEXT,
  body TEXT NOT NULL DEFAULT '',
  author TEXT,
  published_at DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'draft',
  featured BOOLEAN NOT NULL DEFAULT false,
  seo JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL
);
CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  name TEXT NOT NULL,
  alt TEXT,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS redirects (
  id TEXT PRIMARY KEY,
  from_path TEXT NOT NULL UNIQUE,
  to_path TEXT NOT NULL,
  code INTEGER NOT NULL DEFAULT 301,
  hits INTEGER NOT NULL DEFAULT 0
);
`;

const g = globalThis as unknown as { __ddaDb?: Promise<Db>; __ddaLite?: any; __ddaHooks?: boolean };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Is another live process of this app holding the database folder? (PGlite allows only one process per folder.) */
function lockHeldByOther(lockFile: string) {
  try {
    const pid = Number(fs.readFileSync(lockFile, 'utf8').trim());
    if (!pid || pid === process.pid) return false;
    process.kill(pid, 0); // throws if that process no longer exists
    return true;
  } catch {
    return false;
  }
}

/**
 * The host stops idle Node apps. Close PGlite cleanly on shutdown, and checkpoint after a quiet spell,
 * so the files on disk are always consistent even if the process is killed later.
 */
function installHooks(lite: any, lockFile: string) {
  if (g.__ddaHooks) return;
  g.__ddaHooks = true;
  let closing = false;
  const shutdown = async (code: number) => {
    if (closing) return;
    closing = true;
    try { await lite.query('CHECKPOINT'); } catch {}
    try { await lite.close(); } catch {}
    try { if (Number(fs.readFileSync(lockFile, 'utf8')) === process.pid) fs.unlinkSync(lockFile); } catch {}
    process.exit(code);
  };
  for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP'] as const) process.once(sig, () => void shutdown(0));
}

let idleTimer: NodeJS.Timeout | undefined;
function checkpointSoon(lite: any) {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(() => { lite.query('CHECKPOINT').catch(() => {}); }, 20000);
  idleTimer.unref?.();
}

async function openLite(dbDir: string, lockFile: string) {
  const { PGlite } = await import('@electric-sql/pglite');
  // Wait (up to ~15 s) for an older process of this app to let go of the folder.
  for (let i = 0; i < 30 && lockHeldByOther(lockFile); i++) await sleep(500);
  if (lockHeldByOther(lockFile)) throw new Error('Database is in use by another process; retrying on the next request.');
  fs.writeFileSync(lockFile, String(process.pid));
  const lite = new PGlite(dbDir);
  await lite.waitReady;
  return lite;
}

async function create(): Promise<Db> {
  const url = /^postgres(ql)?:\/\//i.test(process.env.DATABASE_URL || '') ? process.env.DATABASE_URL : '';
  let db: Db;
  if (url) {
    const { Pool } = await import('pg');
    const pool = new Pool({ connectionString: url, max: 10 });
    db = { query: async (text, params = []) => (await pool.query(text, params as any[])).rows };
  } else {
    const dir = dataDir(process.env.DATA_DIR, './data');
    fs.mkdirSync(dir, { recursive: true });
    const dbDir = path.join(dir, 'db');
    fs.mkdirSync(dbDir, { recursive: true });
    const lockFile = path.join(dir, 'db.lock');
    let lite: any;
    let lastErr: unknown;
    for (let attempt = 0; attempt < 3 && !lite; attempt++) {
      try { lite = await openLite(dbDir, lockFile); } catch (e) { lastErr = e; console.error('Database open failed (attempt ' + (attempt + 1) + '):', (e as Error).message); await sleep(1000 * (attempt + 1)); }
    }
    if (!lite) throw lastErr;
    g.__ddaLite = lite;
    installHooks(lite, lockFile);
    db = { query: async (text, params = []) => { const rows = (await lite.query(text, params as any[])).rows as any; if (!/^\s*select/i.test(text)) checkpointSoon(lite); return rows; } };
    // PGlite runs one statement per query call
    for (const stmt of SCHEMA.split(';').map((s) => s.trim()).filter(Boolean)) await lite.exec(stmt);
    await lite.query('CHECKPOINT').catch(() => {});
    return db;
  }
  for (const stmt of SCHEMA.split(';').map((s) => s.trim()).filter(Boolean)) await db.query(stmt);
  return db;
}

/** Opens the database once per process. A failed open is not remembered: the next request tries again. */
export function getDb(): Promise<Db> {
  if (!g.__ddaDb) {
    g.__ddaDb = create().catch((err) => {
      g.__ddaDb = undefined;
      throw err;
    });
  }
  return g.__ddaDb;
}

export async function q<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const db = await getDb();
  return db.query<T>(text, params);
}

export async function one<T = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

export function newId(prefix = ''): string {
  return prefix + crypto.randomUUID().replace(/-/g, '').slice(0, 20);
}
