import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { Tag } from 'primereact/tag';
import { SelectButton } from 'primereact/selectbutton';
import { Skeleton } from 'primereact/skeleton';
import { api } from '../api/client';
import type { KullaniciMesajiDto } from '../api/types';
import { useAuth } from '../context/AuthContext';

type MesajFiltre = 'all' | 'unread';

function formatMesajZamani(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Tarayıcı `Intl.RelativeTimeFormat` ile Türkçe göreceli süre */
function formatGoreceliSure(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diffSec = (Date.now() - d.getTime()) / 1000;
  if (diffSec < 0) return formatMesajZamani(iso);

  const rtf = new Intl.RelativeTimeFormat('tr', { numeric: 'auto' });
  if (diffSec < 45) return 'Az önce';
  if (diffSec < 3600) return rtf.format(-Math.round(diffSec / 60), 'minute');
  if (diffSec < 86400) return rtf.format(-Math.round(diffSec / 3600), 'hour');
  if (diffSec < 604800) return rtf.format(-Math.round(diffSec / 86400), 'day');
  if (diffSec < 2592000) return rtf.format(-Math.round(diffSec / 604800), 'week');
  if (diffSec < 31536000) return rtf.format(-Math.round(diffSec / 2592000), 'month');
  return rtf.format(-Math.round(diffSec / 31536000), 'year');
}

function mesajTipGorunumu(tip: string): { etiket: string; ikon: string; tagSeverity: 'info' | 'warning' | 'success' | 'danger' | 'secondary' } {
  if (tip === 'KiralamaIptal') {
    return { etiket: 'Rezervasyon iptali', ikon: 'pi pi-calendar-times', tagSeverity: 'warning' };
  }
  if (tip === 'Sistem' || tip.toLowerCase().includes('sistem')) {
    return { etiket: 'Sistem', ikon: 'pi pi-cog', tagSeverity: 'secondary' };
  }
  return {
    etiket: tip.length > 24 ? `${tip.slice(0, 22)}…` : tip,
    ikon: 'pi pi-bell',
    tagSeverity: 'info',
  };
}

const FILTRE_SECENEKLERI = [
  { label: 'Tümü', value: 'all' as const },
  { label: 'Okunmamış', value: 'unread' as const },
];

export default function MessagesPage() {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const isAdmin = auth.kullanici?.rol === 'Admin';

  const [liste, setListe] = useState<KullaniciMesajiDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [filtre, setFiltre] = useState<MesajFiltre>('all');

  const yukle = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const { data } = await api.get<KullaniciMesajiDto[]>('/api/messages/mine');
      setListe(data);
    } catch {
      setErr('Mesajlar yüklenemedi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      navigate('/', { replace: true });
      return;
    }
    void yukle();
  }, [isAdmin, navigate, yukle]);

  const okunmamisSayisi = useMemo(
    () => liste.reduce((n, m) => n + (m.okunduMu ? 0 : 1), 0),
    [liste]
  );

  const gorunenListe = useMemo(() => {
    if (filtre === 'unread') return liste.filter((m) => !m.okunduMu);
    return liste;
  }, [liste, filtre]);

  if (isAdmin) {
    return (
      <div className="admin-page__loading">
        <ProgressSpinner style={{ width: 48, height: 48 }} />
      </div>
    );
  }

  const okunduIsaretle = async (id: number) => {
    try {
      await api.put(`/api/messages/${id}/read`);
      setListe((prev) =>
        prev.map((m) => (m.id === id ? { ...m, okunduMu: true } : m))
      );
    } catch {
      setErr('Okundu işaretlenemedi.');
    }
  };

  return (
    <div className="messages-page max-w-screen-lg mx-auto px-3 md:px-0">
      <header className="messages-page-hero border-round-xl p-4 md:p-5 mb-4">
        <div className="flex flex-column md:flex-row md:align-items-start md:justify-content-between gap-3">
          <div>
            <p className="messages-page-kicker text-xs font-bold m-0 mb-2 uppercase">Gelen kutusu</p>
            <h1 className="text-2xl md:text-3xl font-bold m-0 mb-2 app-font-display">Mesajlarım</h1>
            <p className="m-0 text-color-secondary text-sm max-w-30rem line-height-3">
              Yönetim ve sistem bildirimleri burada toplanır. Okunmamış iletiler listede öne çıkar.
            </p>
          </div>
          {okunmamisSayisi > 0 && (
            <Tag
              value={`${okunmamisSayisi} okunmamış`}
              severity="info"
              className="messages-page-stat-tag align-self-start md:align-self-center font-semibold"
              icon="pi pi-envelope"
            />
          )}
        </div>
      </header>

      {err && (
        <Message severity="error" text={err} className="w-full mb-3 border-round-lg" />
      )}

      {loading ? (
        <Card className="messages-inbox-panel border-round-xl shadow-2 border-none overflow-hidden">
          <div className="flex flex-column gap-0">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="messages-skeleton-row p-4 flex gap-3 border-bottom-1 surface-border">
                <Skeleton shape="circle" size="3rem" className="shrink-0" />
                <div className="flex-1 flex flex-column gap-2">
                  <Skeleton width="70%" height="1.15rem" />
                  <Skeleton width="40%" height="0.85rem" />
                  <Skeleton width="100%" height="3rem" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : liste.length === 0 ? (
        <Card className="messages-empty border-round-xl shadow-2 border-none text-center py-6 px-4">
          <div className="messages-empty-icon mx-auto mb-3" aria-hidden>
            <i className="pi pi-inbox" />
          </div>
          <h2 className="text-xl font-bold m-0 mb-2">Henüz mesaj yok</h2>
          <p className="m-0 mb-4 text-color-secondary max-w-28rem mx-auto line-height-3">
            Bildirim geldiğinde burada görünecek. Kiralama ve hesap güncellemeleri için bu sayfayı zaman zaman kontrol edebilirsiniz.
          </p>
          <div className="flex flex-wrap justify-content-center gap-2">
            <Button label="Ana sayfa" icon="pi pi-home" onClick={() => navigate('/')} />
            <Button
              label="Panel"
              icon="pi pi-user"
              severity="secondary"
              outlined
              onClick={() => navigate('/panel')}
            />
          </div>
        </Card>
      ) : (
        <>
          <div className="flex flex-column sm:flex-row sm:align-items-center sm:justify-content-between gap-3 mb-3">
            <SelectButton
              value={filtre}
              onChange={(e) => {
                const v = e.value as MesajFiltre | null;
                if (v === 'all' || v === 'unread') setFiltre(v);
              }}
              options={FILTRE_SECENEKLERI}
              optionLabel="label"
              optionValue="value"
              allowEmpty={false}
              className="messages-filter-toggle"
            />
          </div>

          {gorunenListe.length === 0 ? (
            <Card className="border-round-xl shadow-2 border-none">
              <p className="m-0 text-center text-color-secondary">
                {filtre === 'unread'
                  ? 'Okunmamış mesaj yok. Tüm bildirimlerinizi okudunuz.'
                  : 'Gösterilecek mesaj yok.'}
              </p>
              {filtre === 'unread' && (
                <div className="flex justify-content-center mt-3">
                  <Button
                    label="Tüm mesajları göster"
                    icon="pi pi-list"
                    text
                    type="button"
                    onClick={() => setFiltre('all')}
                  />
                </div>
              )}
            </Card>
          ) : (
            <Card className="messages-inbox-panel border-round-xl shadow-2 border-none overflow-hidden p-0">
              <div className="messages-inbox-list" role="list">
                {gorunenListe.map((m, idx) => {
                  const tip = mesajTipGorunumu(m.tip);
                  const sonEleman = idx === gorunenListe.length - 1;
                  return (
                    <article
                      key={m.id}
                      role="listitem"
                      className={`messages-inbox-row ${!m.okunduMu ? 'messages-inbox-row--unread' : ''} ${!sonEleman ? 'border-bottom-1 surface-border' : ''}`}
                    >
                      <div className="messages-inbox-row__inner p-4">
                        <div className="flex gap-3 align-items-start">
                          <div className="messages-inbox-icon shrink-0" aria-hidden>
                            <i className={tip.ikon} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap align-items-start justify-content-between gap-2 mb-2">
                              <div className="flex align-items-center gap-2 flex-wrap min-w-0">
                                <h2 className="m-0 text-lg font-semibold line-height-3">{m.baslik}</h2>
                                {!m.okunduMu && (
                                  <Tag value="Yeni" severity="info" className="text-xs shrink-0" />
                                )}
                              </div>
                              <div className="flex flex-column align-items-end gap-1 shrink-0">
                                <time
                                  className="text-sm text-color font-medium"
                                  dateTime={m.createdAt}
                                  title={formatMesajZamani(m.createdAt)}
                                >
                                  {formatGoreceliSure(m.createdAt)}
                                </time>
                                <span className="text-xs text-color-secondary hidden sm:block">
                                  {formatMesajZamani(m.createdAt)}
                                </span>
                              </div>
                            </div>

                            <div className="flex align-items-center gap-2 flex-wrap mb-3">
                              <Tag value={tip.etiket} severity={tip.tagSeverity} className="text-xs" />
                              {m.rentalId != null && (
                                <span className="text-xs text-color-secondary">Rezervasyon #{m.rentalId}</span>
                              )}
                            </div>

                            <p className="m-0 line-height-3 text-color-secondary" style={{ whiteSpace: 'pre-wrap' }}>
                              {m.icerik}
                            </p>

                            {!m.okunduMu && (
                              <div className="mt-3 pt-3 border-top-1 surface-border border-dashed">
                                <Button
                                  type="button"
                                  label="Okundu olarak işaretle"
                                  icon="pi pi-check"
                                  size="small"
                                  outlined
                                  onClick={() => void okunduIsaretle(m.id)}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
