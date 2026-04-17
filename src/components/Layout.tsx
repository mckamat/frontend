import { useEffect, useMemo } from 'react';
import { Menubar } from 'primereact/menubar';
import { Button } from 'primereact/button';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRentalDraft } from '../context/RentalDraftContext';
import Footer from './Footer';
import MessagesNavButton from './MessagesNavButton';

/** Kiralama sihirbazı ve önizleme/checkout dışındaki sayfalara gidince taslaktaki indirim kodunu sıfırla. */
function useIndirimKoduDisiRotaSifirla() {
  const location = useLocation();
  const { setDraft } = useRentalDraft();

  useEffect(() => {
    const p = location.pathname;
    const kiralamaAkista = /^\/kiralama\/[^/]+$/.test(p) || p === '/onizleme';
    if (!kiralamaAkista) {
      setDraft({ indirimKodu: '' });
    }
  }, [location.pathname, setDraft]);
}

export default function Layout() {
  useIndirimKoduDisiRotaSifirla();
  const navigate = useNavigate();
  const { auth, logout } = useAuth();

  const items = useMemo(() => {
    if (auth.kullanici?.rol === 'Admin') {
      return [];
    }
    return [
      { label: 'Nasıl çalışır?', command: () => navigate('/nasil-calisir') },
      { label: 'Hakkımızda', command: () => navigate('/hakkimizda') },
      { label: 'Franchise', command: () => navigate('/franchise') },
      { label: 'SSS', command: () => navigate('/sss') },
      { label: 'İletişim', command: () => navigate('/iletisim') },
    ];
  }, [auth.kullanici?.rol, navigate]);

  const start = (
    <button type="button" className="app-brand" onClick={() => navigate('/')}>
      <span className="app-brand__mark" aria-hidden>
        <i className="pi pi-car" />
      </span>
      <span className="app-brand__text app-font-display">KAMAT Rent</span>
    </button>
  );

  const end = (
    <div className="app-header__end">
      {auth.kullanici ? (
        <>
          <span className="app-header__greet hidden md:inline">
            <span className="app-header__greet-label">Merhaba,</span>{' '}
            <span className="app-header__greet-name">{auth.kullanici.adSoyad}</span>
          </span>
          {auth.kullanici.rol === 'Admin' && (
            <span className="app-header__admin-nav flex align-items-center flex-wrap gap-1" aria-label="Yönetim menüsü">
              <Button
                type="button"
                label="Araçlar"
                icon="pi pi-car"
                outlined
                size="small"
                className="hidden sm:inline-flex app-header-chip"
                onClick={() => navigate('/admin/araclar')}
              />
              <Button
                type="button"
                label="Kiralamalar"
                icon="pi pi-list"
                outlined
                size="small"
                className="hidden lg:inline-flex app-header-chip"
                onClick={() => navigate('/admin/kiralamalar')}
              />
              <Button
                type="button"
                label="İndirim"
                icon="pi pi-percentage"
                outlined
                size="small"
                className="hidden lg:inline-flex app-header-chip"
                onClick={() => navigate('/admin/indirim-kodlari')}
              />
              <Button
                type="button"
                label="Ekstralar"
                icon="pi pi-box"
                outlined
                size="small"
                className="hidden lg:inline-flex app-header-chip"
                onClick={() => navigate('/admin/ekstralar')}
              />
              <Button
                type="button"
                label="İletişim"
                icon="pi pi-inbox"
                outlined
                size="small"
                className="hidden sm:inline-flex app-header-chip"
                onClick={() => navigate('/admin/iletisim-mesajlari')}
                tooltip="İletişim formu mesajları"
                tooltipOptions={{ position: 'bottom' }}
              />
            </span>
          )}
          {auth.kullanici.rol !== 'Admin' && <MessagesNavButton />}
          <Button
            type="button"
            label="Panel"
            icon="pi pi-user"
            outlined
            size="small"
            className="app-header-chip"
            onClick={() => navigate('/panel')}
          />
          <Button
            type="button"
            label="Çıkış"
            icon="pi pi-sign-out"
            text
            severity="secondary"
            size="small"
            className="app-header-chip app-header-chip--text"
            onClick={logout}
          />
        </>
      ) : (
        <>
          <Button
            type="button"
            label="Giriş"
            text
            size="small"
            className="app-header-chip app-header-chip--text"
            onClick={() => navigate('/giris')}
          />
          <Button
            type="button"
            label="Kayıt ol"
            icon="pi pi-user-plus"
            size="small"
            className="app-header-chip app-header-chip--cta"
            onClick={() => navigate('/kayit')}
          />
        </>
      )}
    </div>
  );

  return (
    <div className="flex flex-column min-h-screen app-shell">
      <header className="app-header">
        <div className="app-header__shell max-w-screen-xl mx-auto w-full px-3 md:px-4">
          <Menubar className="app-menubar" model={items} start={start} end={end} />
        </div>
      </header>
      <main className="app-main p-3 md:p-4 max-w-screen-xl mx-auto w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
