import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { dataDir } from './paths';

export const storageRoot = () => dataDir(process.env.STORAGE_DIR, process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'uploads') : './data/uploads');

/** Saves an uploaded file under STORAGE_DIR and returns its relative path. */
export async function saveFile(folder: string, filename: string, data: Buffer): Promise<string> {
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
  const rel = path.join(safeFolder, `${Date.now()}-${safeName}`);
  const abs = path.join(storageRoot(), rel);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, data);
  return rel;
}

export async function readFile(rel: string): Promise<Buffer> {
  const abs = path.resolve(storageRoot(), rel);
  if (!abs.startsWith(storageRoot() + path.sep)) throw new Error('Invalid path');
  return fs.readFile(abs);
}

export async function deleteFile(rel: string) {
  const abs = path.resolve(storageRoot(), rel);
  if (abs.startsWith(storageRoot() + path.sep)) await fs.rm(abs, { force: true });
}
