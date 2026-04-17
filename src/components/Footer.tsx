import { Link } from 'react-router-dom';

const hizliLinkler = [
  { to: '/', label: 'Ana sayfa' },
  { to: '/nasil-calisir', label: 'Nasıl çalışır?' },
  { to: '/hakkimizda', label: 'Hakkımızda' },
  { to: '/franchise', label: 'Franchise' },
  { to: '/sss', label: 'SSS' },
  { to: '/iletisim', label: 'İletişim' },
  { to: '/panel', label: 'Kullanıcı paneli' },
];

export default function Footer() {
  const yil = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="app-footer__accent" aria-hidden />
      <div className="app-footer__glow" aria-hidden />

      <div className="app-footer__inner max-w-screen-xl mx-auto px-3 md:px-4">
        <div className="app-footer__cols">
          <div className="app-footer__col app-footer__col--brand">
            <div className="app-footer__logo">
              <span className="app-footer__logo-icon" aria-hidden>
                <i className="pi pi-car" />
              </span>
              <span className="app-footer__logo-text app-font-display">KAMAT Rent</span>
            </div>
            <p className="app-footer__lead m-0">
              Şeffaf fiyat, geniş filo ve hızlı rezervasyon ile yolculuğunuzu planlayın. Güvenli ödeme ve
              müşteri odaklı destek.
            </p>
          </div>

          <div className="app-footer__col">
            <h2 className="app-footer__heading">Hızlı bağlantılar</h2>
            <ul className="app-footer__links list-none m-0 p-0">
              {hizliLinkler.map((x) => (
                <li key={x.to}>
                  <Link to={x.to} className="app-footer__link">
                    <i className="pi pi-angle-right app-footer__link-chevron" aria-hidden />
                    {x.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="app-footer__col">
            <h2 className="app-footer__heading">İletişim</h2>
            <ul className="app-footer__contact list-none m-0 p-0">
              <li className="app-footer__contact-item">
                <span className="app-footer__contact-icon" aria-hidden>
                  <i className="pi pi-phone" />
                </span>
                <span>+90 (212) 555 00 00</span>
              </li>
              <li className="app-footer__contact-item">
                <span className="app-footer__contact-icon" aria-hidden>
                  <i className="pi pi-envelope" />
                </span>
                <a href="mailto:destek@kamatrent.local" className="app-footer__mailto">
                  destek@kamatrent.local
                </a>
              </li>
              <li className="app-footer__contact-item">
                <span className="app-footer__contact-icon" aria-hidden>
                  <i className="pi pi-map-marker" />
                </span>
                <span>Etimesgut / Ankara</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="app-footer__bar">
          <p className="app-footer__copy m-0">
            © {yil} <strong>KAMAT Rent</strong>
            <span className="app-footer__copy-sep">·</span>
            <span className="app-footer__copy-sub">Bitirme projesi</span>
          </p>
          <div className="app-footer__badges" aria-hidden>
            <span className="app-footer__badge" title="Araç kiralama">
              <i className="pi pi-car" />
            </span>
            <span className="app-footer__badge" title="Güvenli süreç">
              <i className="pi pi-shield" />
            </span>
            <span className="app-footer__badge" title="Memnuniyet">
              <i className="pi pi-heart-fill" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
