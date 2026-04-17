import type { KiralamaListeOgesi } from '../api/types';

/** API JSON büyük/küçük harf farklarına karşı; admin iptal gerekçesi metni */
export function kiralamaIptalGerekcesiMetni(row: KiralamaListeOgesi): string {
  const r = row as KiralamaListeOgesi & { IptalGerekcesi?: string | null };
  const v = r.iptalGerekcesi ?? r.IptalGerekcesi;
  return typeof v === 'string' ? v.trim() : '';
}
