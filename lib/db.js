import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// One write queue per file, shared across module instances, so two requests
// can't read-modify-write the same JSON file at the same time.
const locks = globalThis.__jsonFileLocks ?? (globalThis.__jsonFileLocks = new Map());

async function ensureFile(file, fallback) {
  const p = path.join(DATA_DIR, file);
  try {
    await fs.access(p);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(p, JSON.stringify(fallback, null, 2));
  }
  return p;
}

export async function readJson(file, fallback = []) {
  const p = await ensureFile(file, fallback);
  const raw = await fs.readFile(p, 'utf8');
  if (!raw.trim()) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    // Fail loudly rather than silently overwriting a damaged file.
    throw new Error(`data/${file} is not valid JSON. Fix or delete it, then retry.`);
  }
}

/**
 * Read a file, let `mutator` change the data in place, then write it back
 * atomically (temp file + rename). Returns whatever `mutator` returns.
 */
export function updateJson(file, mutator, fallback = []) {
  const previous = locks.get(file) ?? Promise.resolve();
  const next = previous
    .catch(() => {})
    .then(async () => {
      const data = await readJson(file, fallback);
      const result = await mutator(data);
      const p = path.join(DATA_DIR, file);
      const tmp = `${p}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(data, null, 2));
      await fs.rename(tmp, p);
      return result;
    });
  locks.set(file, next);
  return next;
}
