import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';

type Variant = 'generic' | 'vehicle';

const metin: Record<Variant, { baslik: string; aciklama: string }> = {
  generic: {
    baslik: 'Bu sayfa yok',
    aciklama:
      'Girdiğiniz adres geçersiz, taşınmış veya hiç var olmamış olabilir. Ana sayfadan devam edebilir veya menüyü kullanabilirsiniz.',
  },
  vehicle: {
    baslik: 'Bu araç bulunamadı',
    aciklama:
      'Bu numaraya ait bir araç yok veya ilan kaldırılmış olabilir. Listeden başka bir araç seçebilirsiniz.',
  },
};

type Props = { variant?: Variant };

export default function NotFoundPage({ variant = 'generic' }: Props) {
  const navigate = useNavigate();
  const { baslik, aciklama } = metin[variant];

  return (
    <div className="not-found-page">
      <div className="not-found-page__glow" aria-hidden />
      <div className="not-found-page__inner">
        <div className="not-found-card border-round-xl shadow-2">
          <div className="not-found-card__badge">
            <i className="pi pi-map-marker text-xl" aria-hidden />
            <span>Geçersiz istek</span>
          </div>

          <p className="not-found-card__code m-0">404</p>
          <h1 className="not-found-card__title app-font-display m-0">{baslik}</h1>
          <p className="not-found-card__text m-0">{aciklama}</p>

          <div className="not-found-card__actions flex flex-wrap gap-2 justify-content-center">
            <Button
              type="button"
              label="Ana sayfaya dön"
              icon="pi pi-home"
              className="not-found-btn-primary"
              onClick={() => navigate('/')}
            />
            <Button
              type="button"
              label="İletişim"
              icon="pi pi-envelope"
              outlined
              severity="secondary"
              onClick={() => navigate('/iletisim')}
            />
          </div>

          <p className="not-found-card__hint m-0 text-center text-sm text-color-secondary">
            <i className="pi pi-info-circle mr-1" aria-hidden />
            Adres çubuğundaki yazımı kontrol edin veya ana sayfadaki araç listesini kullanın.
          </p>
        </div>

        <div className="not-found-page__deco" aria-hidden>
          <i className="pi pi-car not-found-page__deco-icon" />
        </div>
      </div>
    </div>
  );
}
