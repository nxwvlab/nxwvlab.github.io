/**
 * scripts/lib/io.mjs (SRP: proxy-safe upstream HTTP fetching, SHA-256 hashing, and RFC-4180 CSV parsing).
 * Depends on: node:crypto, node:child_process.
 * Excludes: dataset domain normalization and file output layout.
 */

import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export function sha256Hex(content) {
  return createHash('sha256').update(content).digest('hex');
}

export async function fetchVerifiedText(url) {
  const ua = 'nextwave-dataset-sync/1.0 (+https://github.com/nxwvlab/nxwvlab.github.io)';
  const hasProxyEnv = Boolean(
    process.env.HTTPS_PROXY || process.env.https_proxy || process.env.ALL_PROXY || process.env.all_proxy
  );
  if (!hasProxyEnv) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': ua },
        signal: AbortSignal.timeout(15000)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      return { text, sha256: sha256Hex(text) };
    } catch {
      // Fall through to curl for OS/proxy environments
    }
  }
  const { stdout } = await execFileAsync(
    'curl',
    ['-fsSL', '--retry', '2', '--max-time', '30', '-A', ua, url],
    { maxBuffer: 32 * 1024 * 1024 }
  );
  return { text: stdout, sha256: sha256Hex(stdout) };
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.replace(/^\uFEFF/, '').trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (cols[idx] ?? '').trim();
    });
    return obj;
  });
}

export function parseOptionalNumber(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const num = Number(String(raw).replace(/,/g, ''));
  return Number.isFinite(num) ? num : null;
}

export function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
