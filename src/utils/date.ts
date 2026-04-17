export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseIso(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** .NET/SQL sık `Z` olmadan UTC anı döner; tarayıcı offset yoksa bunu yerel sanar. Bu projede bu alanlar UTC saklanır. */
export function parseApiDateTimeUtc(iso: string): Date {
  const t = String(iso).trim();
  if (!t) return new Date(NaN);
  if (/[zZ]$/.test(t)) return new Date(t);
  if (/[+-]\d{2}:\d{2}$/.test(t) || /[+-]\d{4}$/.test(t)) return new Date(t);
  if (!t.includes('T')) return parseIso(t.slice(0, 10));
  return new Date(`${t}Z`);
}

/** API'den gelen ISO tarih (YYYY-MM-DD veya ...T00:00:00) → okunaklı Türkçe tarih. */
export function formatIsoTarihMetni(iso: string): string {
  const datePart = iso.slice(0, 10);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!m) return iso;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  return new Date(y, mo - 1, d).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
