import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';

const adimlar = [
  {
    icon: 'pi-search',
    baslik: 'Araç ve tarih seçin',
    metin:
      'Ana sayfada filtreleri kullanın veya doğrudan araç kartlarından birini açın. Müsaitlik ve günlük fiyat bilgisi anlık gösterilir.',
  },
  {
    icon: 'pi-sliders-h',
    baslik: 'Sihirbazı tamamlayın',
    metin:
      'Sigorta ve ekstraları seçin; ehliyet yılı ve süre kurallarına uygunluğunuz kontrol edilir. Ara özet her adımda güncellenir.',
  },
  {
    icon: 'pi-check-square',
    baslik: 'Önizleme ve onay',
    metin:
      'Tarihler, araç, ekstralar ve tahmini toplam tutarı son kez kontrol edin. Onayladıktan sonra ödeme adımına geçilir.',
  },
  {
    icon: 'pi-wallet',
    baslik: 'Ödeme ve rezervasyon',
    metin:
      'Ödeme tamamlandığında rezervasyonunuz oluşturulur. Panelden takip edebilir; gerekirse destek ekibimize yazabilirsiniz.',
  },
] as const;

export default function NasilCalisirPage() {
  const navigate = useNavigate();

  return (
    <div className="site-page">
      <section className="site-page__hero border-round-xl p-4 md:p-5 mb-4" aria-labelledby="how-title">
        <p className="site-page__eyebrow m-0 mb-2">Rehber</p>
        <h1 id="how-title" className="site-page__title app-font-display m-0 mb-2">
          Nasıl çalışır?
        </h1>
        <p className="site-page__lead m-0">
          KAMAT Rent ile online araç kiralama dört ana adımda özetlenir. Aşağıdaki akış, uygulamadaki gerçek
          sihirbaz ile uyumludur.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <Button
            label="Araçlara göz at"
            icon="pi pi-car"
            className="site-page__cta"
            type="button"
            onClick={() => navigate('/')}
          />
          <Button
            label="SSS"
            icon="pi pi-question-circle"
            outlined
            className="site-page__cta-outline"
            type="button"
            onClick={() => navigate('/sss')}
          />
        </div>
      </section>

      <div className="site-page__timeline">
        {adimlar.map((a, i) => (
          <article
            key={a.baslik}
            className="site-page__timeline-item border-round-xl p-4 mb-3 shadow-2 last:mb-0"
          >
            <div className="flex align-items-start gap-3">
              <div
                className="site-page__timeline-index flex align-items-center justify-content-center flex-shrink-0"
                aria-hidden
              >
                <span className="font-bold">{i + 1}</span>
              </div>
              <div>
                <h2 className="text-lg font-bold m-0 mb-2 app-font-display flex align-items-center gap-2 flex-wrap">
                  <i className={`pi ${a.icon} text-xl`} style={{ color: 'var(--app-brand-mid)' }} aria-hidden />
                  {a.baslik}
                </h2>
                <p className="text-color-secondary m-0 line-height-3">{a.metin}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="site-page__panel border-round-xl p-4 md:p-5 mt-4 text-center">
        <p className="m-0 mb-3 text-color-secondary line-height-3">
          Franchise veya kurumsal filo için farklı süreçler geçerli olabilir; bu sayfa bireysel online kiralama
          akışını anlatır.
        </p>
        <Button
          label="Franchise bilgisi"
          icon="pi pi-briefcase"
          text
          className="font-semibold"
          type="button"
          onClick={() => navigate('/franchise')}
        />
      </section>
    </div>
  );
}
