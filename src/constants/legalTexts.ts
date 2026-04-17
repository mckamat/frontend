/**
 * KVKK, aydınlatma ve kiralama süreci metinleri — tek yerden yönetim için.
 * İçerik örnek / şablondur; hukuki danışmanlık alınarak güncellenmelidir.
 */

export const KVKK_METNI = {
  baslik: 'KVKK kapsamında kişisel veriler',
  metin: `Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca veri sorumlusu sıfatıyla KAMAT Rent tarafından hazırlanmış özet bir bilgilendirmedir.

1. Veri sorumlusu
KAMAT Rent, kullanıcı hesabı oluşturma, kiralama talebi, ödeme ve iletişim süreçlerinde işlenen kişisel verilerden sorumludur.

2. İşlenen veri kategorileri
Kimlik ve iletişim (ad-soyad, e-posta), müşteri işlemleri (rezervasyon, araç seçimi, tarihler), finansal işlem bilgisi (özet tutarlar), teknik loglar (oturum, güvenlik) örnek olarak sayılabilir.

3. İşleme amaçları
Hizmetin sunulması, sözleşmenin kurulması ve ifası, yasal yükümlülüklerin yerine getirilmesi, müşteri desteği ve güvenliğin sağlanması.

4. Aktarım
Veriler, yasal zorunluluk ve hizmetin gerektirdiği ölçüde iş ortakları ve altyapı sağlayıcılarıyla paylaşılabilir; yurt dışına aktarım varsa ayrıca açık rıza veya kanuni düzenlemelere uygunluk sağlanır.

5. Haklarınız
KVKK’nın 11. maddesi kapsamında verilerinize erişim, düzeltme, silme, itiraz ve şikayet hakkı gibi taleplerinizi veri sorumlusuna iletebilirsiniz.

Bu özet, tam hukuki metin yerine geçmez; güncel politika ve sözleşmeler birlikte değerlendirilmelidir.`,
} as const;

export const KISISEL_AYDINLATMA_METNI = {
  baslik: 'Kişisel verilerin işlenmesine ilişkin aydınlatma',
  metin: `6698 sayılı Kanun’un 10. maddesi uyarınca, kişisel verilerinizin işlenmesi hakkında sizleri aydınlatıyoruz.

Kimlik ve iletişim verileriniz; üyelik oluşturma, kiralama rezervasyonu, ödeme ve faturalama, yasal saklama yükümlülükleri ve müşteri hizmetleri amaçlarıyla işlenmektedir.

Veri işlemenin dayanağı; sözleşmenin kurulması veya ifası, açık rızanız (ör. pazarlama iletişimi için ayrıca istenmesi halinde) ve meşru menfaat veya hukuki yükümlülük olabilir.

Verileriniz, hizmetin sunulması için gerekli süre ve yasal zamanaşımı süreleri boyunca saklanır; süre sonunda silinir, yok edilir veya anonim hale getirilir.

Haklarınızı kullanmak için bizimle iletişim kanalları üzerinden başvurabilirsiniz. Başvurularınız, Kanun’un öngördüğü süreler içinde sonuçlandırılır.

Bu metin bilgilendirme amaçlıdır; somut işlemler için güncel aydınlatma metni ve politikalar esas alınır.`,
} as const;

export const KIRALAMA_SISTEM_OZETI = {
  baslik: 'Kiralama süreci ve platform kullanımı',
  metin: `KAMAT Rent üzerinden kiralama adımları özetle şöyledir:

1. Araç seçimi
Ana sayfadan veya liste üzerinden uygun aracı ve tarih aralığını seçersiniz. Müsaitlik ve fiyat bilgisi sistem tarafından gösterilir.

2. Ekstralar ve sigorta
Kiralama sihirbazında ek hizmetler (ör. navigasyon, çocuk koltuğu) ve sigorta seçenekleri seçilebilir; toplam tutar anlık güncellenir.

3. Önizleme ve onay
Özet ekranında tarihler, araç, ekstralar ve tahmini toplam tutarı kontrol edersiniz. Onay sonrası rezervasyon talebiniz oluşturulur.

4. Ödeme ve onay
Ödeme akışı tamamlandığında rezervasyonunuz onaylanır; iptal ve değişiklik kuralları sözleşme ve kampanya koşullarına tabidir.

5. İletişim ve bildirimler
Rezervasyon ve iptal durumlarında e-posta veya hesabınızdaki bildirimler üzerinden bilgilendirilirsiniz.

Yanlış veya eksik bilgi vermenizden doğan uyuşmazlıklardan kullanıcı sorumludur. Trafik kurallarına ve araç teslim şartlarına uymanız gerekir.`,
} as const;

/** Diyaloglarda kullanılacak anahtarlar */
export type LegalMetinAnahtari = 'kvkk' | 'kisiselAydinlatma' | 'kiralamaSistemi';

export const LEGAL_METIN_MAP: Record<
  LegalMetinAnahtari,
  { baslik: string; metin: string }
> = {
  kvkk: KVKK_METNI,
  kisiselAydinlatma: KISISEL_AYDINLATMA_METNI,
  kiralamaSistemi: KIRALAMA_SISTEM_OZETI,
};
