import { Accordion, AccordionTab } from 'primereact/accordion';

const sorular = [
  {
    baslik: 'Rezervasyonu nasıl oluştururum?',
    icerik:
      'Ana sayfadan araç ve tarih aralığını seçin, araç detayından “Kirala” ile sihirbazı tamamlayın. Sigorta ve ekstraları seçtikten sonra önizleme ekranında bilgilerinizi kontrol edip onaylarsınız. Ödeme adımından sonra rezervasyonunuz panele düşer.',
  },
  {
    baslik: 'İptal veya değişiklik yapabilir miyim?',
    icerik:
      'İptal ve değişiklik kuralları seçilen tarife ve kampanyaya göre değişebilir. Güncel durum için kullanıcı panelinizdeki rezervasyon detayına bakın veya iletişim kanallarımızdan destek alın.',
  },
  {
    baslik: 'Hangi belgeler gerekir?',
    icerik:
      'Geçerli sürücü belgesi ve kimlik bilgileri rezervasyon sırasında veya araç tesliminde istenebilir. Ehliyet yılı, seçtiğiniz araç için tanımlı minimum şartı karşılamalıdır.',
  },
  {
    baslik: 'Sigorta seçenekleri nelerdir?',
    icerik:
      'Kiralama sihirbazında sigorta paketleri (ör. mini hasar güvencesi, tam kasko) listelenir. Seçiminiz anlık fiyata yansır; detaylar özet ekranında görüntülenir.',
  },
  {
    baslik: 'Ödeme nasıl alınır?',
    icerik:
      'Ödeme akışı önizleme onayından sonra tamamlanır. Başarılı işlem sonrası onay bilgisi hesabınıza ve iletişim adresinize iletilir.',
  },
  {
    baslik: 'Ekstra ürünler (navigasyon vb.) nasıl eklenir?',
    icerik:
      'Kiralama adımlarında ekstralar bölümünden günlük ücretli seçenekleri işaretleyebilirsiniz. Toplam tutar anında güncellenir.',
  },
  {
    baslik: 'Admin ile müşteri hesabı farkı nedir?',
    icerik:
      'Müşteri hesabı ile rezervasyon ve profil yönetimi yapılır. Yönetici hesabı filo, kiralama listesi ve kampanya yönetimi içindir; normal kullanıcı kaydıyla atanmaz.',
  },
] as const;

export default function FaqPage() {
  return (
    <div className="site-page">
      <section className="site-page__hero site-page__hero--soft border-round-xl p-4 md:p-5 mb-4" aria-labelledby="faq-title">
        <p className="site-page__eyebrow m-0 mb-2">Yardım</p>
        <h1 id="faq-title" className="site-page__title app-font-display m-0 mb-2">
          Sıkça sorulan sorular
        </h1>
        <p className="site-page__lead m-0">
          Kiralama süreci, ödeme ve hesap ile ilgili en çok merak edilen konuların kısa yanıtları. Daha fazla
          bilgi için iletişim sayfamızdan bize yazabilirsiniz.
        </p>
      </section>

      <div className="site-page__accordion-wrap border-round-xl overflow-hidden shadow-2">
        <Accordion multiple className="site-page__accordion">
          {sorular.map((s) => (
            <AccordionTab key={s.baslik} header={s.baslik}>
              <p className="m-0 line-height-3 text-color-secondary">{s.icerik}</p>
            </AccordionTab>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
