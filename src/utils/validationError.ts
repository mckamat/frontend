/** ASP.NET validation ProblemDetails.errors */
export type ValidationProblemBody = {
  errors?: Record<string, string[]>;
  title?: string;
  mesaj?: string;
};

const alanEtiketi: Record<string, string> = {
  AdSoyad: 'Ad soyad',
  Email: 'E-posta',
  Sifre: 'Şifre',
  EhliyetYili: 'Ehliyet yılı',
  Konu: 'Konu',
  Mesaj: 'Mesaj',
  Kod: 'Kod',
  Ad: 'Ad',
  GunlukFiyat: 'Günlük fiyat',
  IndirimTipi: 'İndirim tipi',
  IndirimDegeri: 'İndirim değeri',
  GecerlilikBaslangic: 'Geçerlilik başlangıcı',
  GecerlilikBitis: 'Geçerlilik bitişi',
  MusteriyeEkNot: 'Müşteriye ek not',
  Gerekce: 'İptal gerekçesi',
};

/** Backend validation (400) veya boş title için metin üretir. */
export function validationMesajiOlustur(data: ValidationProblemBody): string {
  if (data.errors && Object.keys(data.errors).length > 0) {
    const satirlar: string[] = [];
    for (const [key, msgs] of Object.entries(data.errors)) {
      const etiket = alanEtiketi[key] ?? key;
      for (const m of msgs) {
        satirlar.push(`${etiket}: ${m}`);
      }
    }
    return satirlar.join(' ');
  }
  return data.title ?? data.mesaj ?? 'İstek geçersiz.';
}

/** Axios hatasından kullanıcıya gösterilecek metin (400 validation, mesaj, varsayılan). */
export function axiosHataMetni(
  e: unknown,
  varsayilan: string
): string {
  const ax = e as {
    response?: {
      status?: number;
      data?: ValidationProblemBody & { mesaj?: string };
    };
  };
  const status = ax.response?.status;
  const data = ax.response?.data;
  if (status === 400 && data) {
    return validationMesajiOlustur(data);
  }
  if (data?.mesaj) {
    return data.mesaj;
  }
  return varsayilan;
}
