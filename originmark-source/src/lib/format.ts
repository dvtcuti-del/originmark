import type { RegistryRecord } from './types';

export function stripHash(value: string): string {
  return String(value || '').replace(/[^a-fA-F0-9]/g, '').toUpperCase();
}

export function groupHash(hex: string): string {
  const clean = stripHash(hex);
  return clean.match(/.{1,4}/g)?.join('-') ?? clean;
}

export function shortFingerprint(record: Pick<RegistryRecord, 'hash' | 'fingerprintShort'>): string {
  if (record.fingerprintShort) return record.fingerprintShort;
  return groupHash(record.hash).split('-').slice(0, 8).join('-');
}

export function formatHashFull(hex: string): string {
  return groupHash(hex);
}

export function formatDate(iso: string, opts: { time?: boolean } = {}): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  if (opts.time) {
    const hh = String(d.getUTCHours()).padStart(2, '0');
    const mm = String(d.getUTCMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} · ${hh}:${mm} UTC`;
  }
  return `${day}/${month}/${year}`;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export function registrationNumber(date = new Date(), seq = 1): string {
  const year = date.getUTCFullYear();
  return `OM-${year}-${String(seq).padStart(4, '0')}`;
}

export function signatureFor(hash: string, issuedAt: string): string {
  const year = new Date(issuedAt).getUTCFullYear();
  const tail = stripHash(hash).slice(-4);
  return `OM-${year}-${tail}-RG`;
}

export function absoluteRecordUrl(id: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#/registry/${encodeURIComponent(id)}`;
}

export function absoluteCertificateUrl(fingerprint: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#/certificate?fingerprint=${encodeURIComponent(fingerprint)}`;
}

export function createRightsNotice(record: RegistryRecord): string {
  const year = new Date(record.registeredAt).getUTCFullYear();
  return `© ${year} ${record.copyrightHolder}. All rights reserved.`;
}

export function initials(name: string): string {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
}

export function hashMatches(record: RegistryRecord, hex: string): boolean {
  const target = stripHash(hex);
  if (!target) return false;
  const full = stripHash(record.hash);
  const short = stripHash(record.fingerprintShort);
  if (target.length >= 6) {
    return full.startsWith(target) || short.startsWith(target) || full === target || short === target;
  }
  return full === target || short === target;
}

export function recordMatchesQuery(record: RegistryRecord, rawQuery: string, opts: { fingerprintOnly?: boolean } = {}): boolean {
  const query = String(rawQuery || '').trim();
  if (!query) return false;
  const hex = stripHash(query);
  if (/^[a-fA-F0-9\s-]+$/.test(query) && hex.length >= 6) {
    if (hashMatches(record, hex)) return true;
  }
  if (opts.fingerprintOnly) return false;
  if (record.id.toLowerCase() === query.toLowerCase()) return true;
  if (record.title.toLowerCase().includes(query.toLowerCase())) return true;
  return false;
}
