import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Badge } from 'primereact/badge';
import { api } from '../api/client';
import type { KullaniciMesajiDto } from '../api/types';

type Props = { className?: string };

/**
 * Giriş yapan kullanıcı için header’da mesaj ikonu + okunmamış sayısı.
 * Sayfa değişince ve pencere odaklanınca sayı yenilenir.
 */
export default function MessagesNavButton({ className }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(() => {
    void api
      .get<KullaniciMesajiDto[]>('/api/messages/mine')
      .then(({ data }) => setUnread(data.filter((m) => !m.okunduMu).length))
      .catch(() => setUnread(0));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh, location.pathname]);

  useEffect(() => {
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);

  return (
    <Button
      type="button"
      text
      rounded
      size="small"
      tooltip="Mesajlarım"
      tooltipOptions={{ position: 'bottom' }}
      className={['p-overlay-badge', 'app-header-inbox', className].filter(Boolean).join(' ')}
      aria-label="Mesajlarım"
      onClick={() => navigate('/mesajlar')}
    >
      <i className="pi pi-inbox text-xl" />
      {unread > 0 && (
        <Badge value={unread > 99 ? '99+' : unread} severity="danger" />
      )}
    </Button>
  );
}
