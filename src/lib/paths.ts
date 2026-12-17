import os from 'node:os';
import path from 'node:path';

/**
 * Resolves a data folder from an env value. "~/x" means the server user's home folder,
 * which survives redeploys on hosts that replace the app folder on every build.
 */
export function dataDir(envValue: string | undefined, fallback: string) {
  const v = (envValue || fallback).trim();
  if (v === '~' || v.startsWith('~/')) return path.join(os.homedir(), v.slice(1));
  return path.resolve(process.cwd(), v);
}
