import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';

const avantajlar = [
  {
    icon: 'pi-briefcase',
    baslik: 'Marka ve sistem',
    metin:
      'KAMAT Rent altyapısı, rezervasyon motoru ve müşteri deneyimi şablonlarıyla hızlı açılış; operasyonel süreçler tek panelden yönetilir.',
  },
  {
    icon: 'pi-users',
    baslik: 'Eğitim & operasyon',
    metin:
      'Açılış öncesi ve süreç içi eğitimler, filo standartları ve müşteri iletişimi için hazır rehberler sunulur.',
  },
  {
    icon: 'pi-chart-line',
    baslik: 'Büyüme odaklı',
    metin:
      'Bölgesel talep ve mevsimsellik için kampanya, indirim kodu ve ekstra gelir kalemleriyle esnek yapı.',
  },
] as const;

const adimlar = [
  'Ön görüşme ve bölge değerlendirmesi',
  'Franchise sözleşmesi ve marka kullanımı',
  'Lokasyon / filo planı ve eğitim takvimi',
  'Yayına alma ve sürekli destek',
] as const;

export default function FranchisePage() {
  const navigate = useNavigate();

  return (
    <div className="site-page">
      <section className="site-page__hero border-round-xl p-4 md:p-5 mb-4" aria-labelledby="franchise-title">
        <p className="site-page__eyebrow m-0 mb-2">İş ortaklığı</p>
        <h1 id="franchise-title" className="site-page__title app-font-display m-0 mb-2">
          Franchise
        </h1>
        <p className="site-page__lead m-0">
          KAMAT Rent markasıyla yerel pazarda güvenilir araç kiralama hizmeti sunmak isteyen girişimciler ve
          filo yatırımcıları için franchise modeli. Süreçleri birlikte planlayalım; bölgenize özel teklif için
          iletişime geçin.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <Button
            label="İletişime geç"
            icon="pi pi-send"
            className="site-page__cta"
            type="button"
            onClick={() => navigate('/iletisim')}
          />
          <Button
            label="Markayı tanıyın"
            icon="pi pi-info-circle"
            outlined
            className="site-page__cta-outline"
            type="button"
            onClick={() => navigate('/hakkimizda')}
          />
        </div>
      </section>

      <div className="grid mb-4">
        {avantajlar.map((a) => (
          <div key={a.baslik} className="col-12 md:col-4">
            <Card className="site-page__feature h-full border-round-xl shadow-2 border-none">
              <div className="site-page__feature-icon" aria-hidden>
                <i className={`pi ${a.icon}`} />
              </div>
              <h2 className="text-lg font-bold m-0 mb-2 app-font-display">{a.baslik}</h2>
              <p className="text-color-secondary m-0 line-height-3 text-sm">{a.metin}</p>
            </Card>
          </div>
        ))}
      </div>

      <section className="site-page__panel border-round-xl p-4 md:p-5 mb-4">
        <h2 className="text-xl font-bold m-0 mb-3 app-font-display">Tipik süreç</h2>
        <ol className="site-page__steps m-0 pl-0 list-none">
          {adimlar.map((t, i) => (
            <li
              key={t}
              className={`site-page__step flex align-items-start gap-3 ${i === adimlar.length - 1 ? 'mb-0' : 'mb-3'}`}
            >
              <span className="site-page__step-num flex align-items-center justify-content-center">{i + 1}</span>
              <span className="line-height-3">{t}</span>
            </li>
          ))}
        </ol>
        <p className="text-color-secondary text-sm m-0 mt-3 line-height-3">
          Detaylar bölge, yatırım büyüklüğü ve mevcut filo koşullarına göre değişir. Ön değerlendirme için form
          veya telefon ile bize ulaşmanız yeterlidir.
        </p>
      </section>

      <section
        className="site-page__cta-strip border-round-xl p-4 md:p-5 flex flex-column md:flex-row align-items-center justify-content-between gap-3"
        aria-label="Franchise başvurusu"
      >
        <div>
          <h2 className="text-lg font-bold m-0 mb-1 app-font-display">Bölgenizde KAMAT Rent açmayı düşünüyor musunuz?</h2>
          <p className="m-0 text-sm opacity-95 line-height-3">
            Kısa bir mesajla başlayın; ekibimiz en uygun kanaldan size döner.
          </p>
        </div>
        <Button
          label="İletişim formu"
          icon="pi pi-arrow-right"
          iconPos="right"
          className="w-full md:w-auto site-page__cta"
          type="button"
          onClick={() => navigate('/iletisim')}
        />
      </section>
    </div>
  );
}
