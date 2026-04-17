/** Demo ödeme — gerçek tahsilat yok; sadece istemci tarafı doğrulama. */

export function rakamlariAl(s: string): string {
  return s.replace(/\D/g, '');
}

/** MM/YY — geçmiş ay/yıl kabul edilmez */
export function sonKullanmaGecerli(expiry: string): boolean {
  const t = expiry.trim().replace(/\s/g, '');
  const m = /^(\d{2})\/(\d{2})$/.exec(t);
  if (!m) return false;
  const ay = parseInt(m[1], 10);
  const yil = 2000 + parseInt(m[2], 10);
  if (ay < 1 || ay > 12) return false;
  const simdi = new Date();
  const y = simdi.getFullYear();
  const a = simdi.getMonth() + 1;
  if (yil < y || (yil === y && ay < a)) return false;
  return true;
}

export function kartSahibiGecerli(ad: string): boolean {
  return ad.trim().length >= 3;
}

/** Visa/MC/Discover: 3 hane; Amex: 4 olabilir */
export function cvvGecerli(cvv: string, issuer: string): boolean {
  const d = rakamlariAl(cvv);
  const amex =
    issuer === 'amex' ||
    issuer === 'american-express' ||
    issuer.includes('amex');
  if (amex) return d.length === 4;
  return d.length === 3;
}
