export interface KullaniciOzeti {
  id: number;
  adSoyad: string;
  email: string;
  rol: string;
  ehliyetYili: number;
}

export interface GirisYaniti {
  token: string;
  sonKullanma: string;
  kullanici: KullaniciOzeti;
}

export interface AracDto {
  id: number;
  marka: string;
  model: string;
  yil: number;
  gunlukFiyat: number;
  vitesTuru: string;
  yakitTuru: string;
  kasaTipi: string;
  segment: string;
  minimumEhliyetYili: number;
  imageUrls: string[];
  aktifMi: boolean;
}

/** Liste ve özetlerde kullanılacak kapak görseli (Sira=0). */
export function aracKapakUrl(a: Pick<AracDto, 'imageUrls'>): string {
  return a.imageUrls?.[0] ?? '';
}

export interface SigortaSecenegiDto {
  id: number;
  kod: string;
  ad: string;
  gunlukFiyat: number;
}

export interface EkstraDto {
  id: number;
  kod: string;
  ad: string;
  gunlukFiyat: number;
}

export interface KatalogYaniti {
  sigortaSecenekleri: SigortaSecenegiDto[];
  ekstralar: EkstraDto[];
}

export interface FiyatHesapDto {
  gunSayisi: number;
  aracTutari: number;
  sigortaTutari: number;
  ekstraTutari: number;
  /** İndirim öncesi ara toplam */
  araToplam: number;
  indirimTutari: number;
  /** İndirim sonrası ödenecek toplam */
  toplam: number;
}

export interface KiralamaListeOgesi {
  id: number;
  aracId: number;
  aracOzeti: string;
  aracGorselUrl?: string;
  baslangicTarihi: string;
  bitisTarihi: string;
  gunSayisi: number;
  toplamFiyat: number;
  sigortaKodu: string;
  durum: string;
  /** Admin iptali sonrası; yalnızca iptal kayıtlarında dolu olabilir */
  iptalGerekcesi?: string | null;
  olusturulma: string;
  musteriAdi?: string;
  musteriEmail?: string;
}

export interface KiralamaGunlukOzetOgesi {
  /** yyyy-MM-dd */
  tarih: string;
  adet: number;
}

export interface KiralamaGunlukIstatistikYaniti {
  gunler: KiralamaGunlukOzetOgesi[];
  toplamBuDonem: number;
  toplamOncekiDonem: number;
  oncekiDonemeGoreDegisimYuzdesi: number | null;
}

/** Müşteri bazlı kiralama dağılımı (pasta grafik). */
export interface MusteriKiralamaOzetDto {
  etiket: string;
  adet: number;
}

export interface KullaniciMesajiDto {
  id: number;
  tip: string;
  baslik: string;
  icerik: string;
  rentalId: number | null;
  okunduMu: boolean;
  createdAt: string;
}

/** İletişim sayfası formundan gelen kayıtlar (admin). */
export interface IletisimMesajiDto {
  id: number;
  adSoyad: string;
  email: string;
  konu: string;
  mesaj: string;
  createdAt: string;
}

export type IndirimTipi = 'Yuzde' | 'SabitTutar';

export interface IndirimKoduDto {
  id: number;
  kod: string;
  aciklama: string | null;
  indirimTipi: IndirimTipi;
  indirimDegeri: number;
  minSepetTutari: number | null;
  maxIndirimTutari: number | null;
  gecerlilikBaslangic: string;
  gecerlilikBitis: string;
  aktifMi: boolean;
  toplamKullanimLimiti: number | null;
  kullaniciBasiLimit: number | null;
  createdAt: string;
}

/** Demo ödeme yanıtı (POST /api/payments/mock). */
export interface MockOdemeYaniti {
  basarili: boolean;
  mesaj: string;
}
