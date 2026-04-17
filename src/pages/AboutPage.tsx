import { Link } from 'react-router-dom';
import { Button } from 'primereact/button';

const nedenBiz = [
  {
    icon: 'pi-shield',
    baslik: 'Güvenli Araçlar',
    metin: 'Tüm araçlarımız düzenli bakımlı ve güvenlik kontrolünden geçmiştir.',
  },
  {
    icon: 'pi-headphones',
    baslik: '7/24 Destek',
    metin: 'Günün her saati size yardımcı olmaya hazır müşteri hizmetleri ekibimiz.',
  },
  {
    icon: 'pi-wallet',
    baslik: 'Uygun Fiyatlar',
    metin: 'Piyasanın en uygun fiyatlarıyla kaliteli araç kiralama hizmeti.',
  },
  {
    icon: 'pi-bolt',
    baslik: 'Kolay Rezervasyon',
    metin: 'Sadece birkaç tıkla aracınızı rezerve edin, zahmetsiz işlem.',
  },
  {
    icon: 'pi-thumbs-up',
    baslik: 'Müşteri Memnuniyeti',
    metin: 'Binlerce memnun müşterimizin tercihi olan güvenilir hizmet.',
  },
] as const;

const kurumsal = [
  {
    icon: 'pi-building',
    baslik: 'Firma',
    metin:
      'Kamat Rent, tek şubeli yapısıyla şeffaf fiyatlandırma ve güvenilir filo yönetimi sunar. Amacımız, kullanıcılar için sade ve net bir kiralama deneyimi sağlamaktır.',
  },
  {
    icon: 'pi-flag',
    baslik: 'Misyon',
    metin:
      'Müşterilerimize güvenli, hızlı ve anlaşılır süreçlerle araç kiralama hizmeti vermek; rezervasyonları çakışma kontrolü ve doğru fiyat hesaplarıyla yönetmek.',
  },
  {
    icon: 'pi-compass',
    baslik: 'Vizyon',
    metin:
      'Bölgesel ölçekte güvenilir bir marka olmak; dijital kanallarda kullanıcı dostu arayüzler ve tutarlı iş kuralları ile öne çıkmak.',
  },
] as const;

const degerRozetleri = [
  { icon: 'pi-verified', metin: 'Şeffaf günlük fiyat' },
  { icon: 'pi-calendar', metin: 'Çakışma kontrolü' },
  { icon: 'pi-lock', metin: 'Güvenli süreçler' },
  { icon: 'pi-desktop', metin: 'Tam dijital deneyim' },
] as const;

const adimlar = [
  {
    baslik: 'Filo ve fiyatları inceleyin',
    metin:
      'Ana sayfadan filtreleyin; günlük fiyatları ve araç özelliklerini karşılaştırın. İsterseniz tarih aralığı vererek yalnızca müsait araçları listeleyin.',
  },
  {
    baslik: 'Rezervasyon sihirbazını tamamlayın',
    metin:
      'Sigorta ve ekstraları seçin; anlık fiyat özetini görün. Süreç boyunca net bilgi ve adım adım yönlendirme alırsınız.',
  },
  {
    baslik: 'Onaylayın ve yola çıkın',
    metin:
      'Önizlemeyi kontrol edip kiralamanızı oluşturun. Rezervasyonlarınız panelinizden takip edilebilir; destek için iletişim kanallarımız açıktır.',
  },
] as const;

export default function AboutPage() {
  return (
    <div className="about-page">
      <section className="home-hero border-round-xl mb-4 about-hero" aria-labelledby="about-hero-title">
        <div className="home-hero-inner p-4 md:p-5">
          <div className="grid align-items-center">
            <div className="col-12 md:col-8">
              <p className="about-hero-kicker text-sm font-bold m-0 mb-2 uppercase" style={{ letterSpacing: '0.08em' }}>
                KAMAT Rent
              </p>
              <h1 id="about-hero-title" className="text-3xl md:text-4xl font-bold m-0 mb-3 line-height-3 app-font-display">
                Hakkımızda
              </h1>
              <p className="about-hero-lead m-0 text-lg line-height-3" style={{ maxWidth: '40rem' }}>
                Dijital kanallarda sade bir kiralama deneyimi sunuyoruz: güncel filo, net fiyatlar ve rezervasyonlarınız için
                çakışma kontrolü. Aşağıda değerlerimizi, kurumsal kimliğimizi ve hizmet yaklaşımımızı bulabilirsiniz.
              </p>
              <ul className="about-hero-list list-none m-0 mt-3 pl-0">
                <li>
                  <i className="pi pi-check-circle" aria-hidden />
                  <span>Günlük fiyat ve ek ücretler konusunda şeffaflık</span>
                </li>
                <li>
                  <i className="pi pi-check-circle" aria-hidden />
                  <span>Güvenli ve düzenli bakımlı araç filosu</span>
                </li>
                <li>
                  <i className="pi pi-check-circle" aria-hidden />
                  <span>Rezervasyonlarda tarih çakışması kontrolü ile doğru planlama</span>
                </li>
              </ul>
            </div>
            <div className="col-12 md:col-4 about-hero-side mt-4 md:mt-0">
              <div className="about-hero-panel">
                <div className="about-hero-panel-ico" aria-hidden>
                  <i className="pi pi-heart-fill" />
                </div>
                <strong>Müşteri odaklı</strong>
                <span>Basit arayüz, anlaşılır süreçler ve tutarlı iş kuralları ile yanınızdayız.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid about-pill-row mb-4">
        {degerRozetleri.map((r) => (
          <div key={r.metin} className="col-12 sm:col-6 md:col-3 flex justify-content-center">
            <span className="about-pill">
              <i className={`pi ${r.icon}`} aria-hidden />
              {r.metin}
            </span>
          </div>
        ))}
      </div>

      <section className="about-steps-section" aria-labelledby="nasil-baslik">
        <div className="about-why-head">
          <h2 id="nasil-baslik">Nasıl çalışıyoruz?</h2>
          <p>Üç adımda özetlenen kiralama deneyimi</p>
        </div>
        <div className="grid">
          {adimlar.map((a, i) => (
            <div key={a.baslik} className="col-12 md:col-4">
              <article className="about-step-card">
                <div className="about-step-num">{i + 1}</div>
                <h3>{a.baslik}</h3>
                <p>{a.metin}</p>
              </article>
            </div>
          ))}
        </div>
      </section>

      <div className="about-cta-strip">
        <div>
          <h2>Sorunuz mu var?</h2>
          <p>İletişim formumuzdan bize yazın; kiralama veya filo hakkında yardımcı olmaktan memnuniyet duyarız.</p>
        </div>
        <Link to="/iletisim" className="no-underline">
          <Button label="İletişime geç" icon="pi pi-arrow-right" iconPos="right" />
        </Link>
      </div>

      <section className="about-why-section" aria-labelledby="neden-baslik">
        <div className="about-why-head">
          <h2 id="neden-baslik">Neden Bizi Seçmelisiniz?</h2>
          <p>Size en iyi hizmeti sunmak için buradayız</p>
        </div>

        <div className="grid">
          {nedenBiz.map((oz) => (
            <div key={oz.baslik} className="col-12 sm:col-6 xl:col-4">
              <article className="about-why-card">
                <div className="about-why-card-ico" aria-hidden>
                  <i className={`pi ${oz.icon}`} />
                </div>
                <h3>{oz.baslik}</h3>
                <p>{oz.metin}</p>
              </article>
            </div>
          ))}
        </div>
      </section>

      <section className="about-why-section about-kurumsal-section" aria-labelledby="kurumsal-baslik">
        <div className="about-why-head">
          <h2 id="kurumsal-baslik">Kurumsal</h2>
          <p>Kim olduğumuz, önceliklerimiz ve geleceğe dair yol haritamız</p>
        </div>

        <div className="grid">
          {kurumsal.map((oz, i) => (
            <div
              key={oz.baslik}
              className={i === 2 ? 'col-12' : 'col-12 md:col-6'}
            >
              <article className="about-why-card about-kurumsal-card">
                <div className="about-why-card-ico" aria-hidden>
                  <i className={`pi ${oz.icon}`} />
                </div>
                <h3>{oz.baslik}</h3>
                <p>{oz.metin}</p>
              </article>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
