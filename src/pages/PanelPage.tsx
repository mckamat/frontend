import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { Skeleton } from 'primereact/skeleton';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import { Tag } from 'primereact/tag';
import { api } from '../api/client';
import type { KiralamaListeOgesi } from '../api/types';
import { useAuth } from '../context/AuthContext';
import { formatIsoTarihMetni } from '../utils/date';
import { kiralamaIptalGerekcesiMetni } from '../utils/rental';

const SIGORTA_ETIKET: Record<string, string> = {
  Yok: 'Sigortasız',
  Mini: 'Mini Hasar Güvencesi',
  TamKasko: 'Tam Kasko',
};

function sigortaGosterim(kod: string) {
  return SIGORTA_ETIKET[kod] ?? kod;
}

function olusturulmaMetni(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
}

function durumEtiketi(kod: string): string {
  if (kod === 'Onaylandi') return 'Onaylı';
  if (kod === 'Iptal') return 'İptal';
  return kod;
}

function durumSeverity(kod: string): 'success' | 'danger' | 'secondary' {
  if (kod === 'Onaylandi') return 'success';
  if (kod === 'Iptal') return 'danger';
  return 'secondary';
}

export default function PanelPage() {
  const navigate = useNavigate();
  const { auth, refreshProfil } = useAuth();
  const isAdmin = auth.kullanici?.rol === 'Admin';

  const [adSoyad, setAdSoyad] = useState(auth.kullanici?.adSoyad ?? '');
  const [ehliyetYili, setEhliyetYili] = useState(auth.kullanici?.ehliyetYili ?? 2018);
  const [liste, setListe] = useState<KiralamaListeOgesi[]>([]);
  const [loading, setLoading] = useState(!isAdmin);
  const [msg, setMsg] = useState<string | null>(null);
  const [detay, setDetay] = useState<KiralamaListeOgesi | null>(null);

  useEffect(() => {
    if (auth.kullanici) {
      setAdSoyad(auth.kullanici.adSoyad);
      setEhliyetYili(auth.kullanici.ehliyetYili);
    }
  }, [auth.kullanici]);

  useEffect(() => {
    if (isAdmin) return;
    let c = false;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get<KiralamaListeOgesi[]>('/api/rentals/mine');
        if (!c) setListe(data);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [isAdmin]);

  const kaydet = async () => {
    setMsg(null);
    await api.put('/api/auth/me', { adSoyad, ehliyetYili });
    await refreshProfil();
    setMsg('Profil güncellendi.');
  };

  const detayFooter = (
    <Button label="Kapat" icon="pi pi-times" onClick={() => setDetay(null)} />
  );

  const adminKisayollar = [
    { label: 'Özet panel', icon: 'pi pi-chart-line', to: '/' },
    { label: 'Araçlar', icon: 'pi pi-car', to: '/admin/araclar' },
    { label: 'Kiralamalar', icon: 'pi pi-list', to: '/admin/kiralamalar' },
    { label: 'İndirim kodları', icon: 'pi pi-percentage', to: '/admin/indirim-kodlari' },
    { label: 'Ekstralar', icon: 'pi pi-box', to: '/admin/ekstralar' },
  ];

  const hitapAd = useMemo(() => {
    const s = (adSoyad || auth.kullanici?.adSoyad || '').trim();
    if (!s) return '';
    return s.split(/\s+/)[0] ?? '';
  }, [adSoyad, auth.kullanici?.adSoyad]);

  if (isAdmin) {
    return (
      <div className="admin-panel-page">
        <section className="admin-page__hero border-round-xl mb-4" aria-label="Yönetici hesabı">
          <div className="admin-page__hero-inner p-4 md:p-5">
            <p className="admin-dashboard__eyebrow m-0 mb-2">Hesap</p>
            <h1 className="text-3xl md:text-4xl font-bold m-0 mb-2 line-height-3">Yönetici profili</h1>
            <p className="m-0 text-lg opacity-95 line-height-3" style={{ maxWidth: '40rem' }}>
              Burada yalnızca hesap bilgilerinizi düzenlersiniz. Filo, rezervasyonlar ve kampanyalar için
              kısayolları veya üst menüyü kullanın; müşteri kiralama akışı ve mesajlar bu rol için
              gizlenmiştir.
            </p>
          </div>
        </section>

        {msg && <Message severity="success" text={msg} className="w-full mb-3 border-round-lg" />}

        <div className="grid">
          <div className="col-12 lg:col-5">
            <Card title="Hesap bilgileri" className="admin-dashboard__stat h-full border-round-xl shadow-2">
              <div className="field mb-3">
                <label className="block mb-2 font-medium">Ad soyad</label>
                <InputText
                  value={adSoyad}
                  onChange={(e) => setAdSoyad(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="field mb-3">
                <label className="block mb-2 font-medium">E-posta</label>
                <InputText value={auth.kullanici?.email ?? ''} disabled className="w-full" />
              </div>
              <div className="field mb-3">
                <label className="block mb-2 font-medium">Ehliyet yılı</label>
                <InputNumber
                  value={ehliyetYili}
                  onValueChange={(e) => setEhliyetYili(Number(e.value ?? 2018))}
                  className="w-full"
                  useGrouping={false}
                />
              </div>
              <Button label="Kaydet" icon="pi pi-save" onClick={() => void kaydet()} />
            </Card>
          </div>
          <div className="col-12 lg:col-7">
            <Card title="Yönetim kısayolları" className="admin-dashboard__stat h-full border-round-xl shadow-2">
              <p className="text-color-secondary m-0 mb-3 line-height-3">
                Ana sayfadaki özet grafikler ve aşağıdaki bağlantılarla işlemlere geçin.
              </p>
              <div className="grid">
                {adminKisayollar.map((x) => (
                  <div key={x.to} className="col-12 sm:col-6">
                    <Button
                      type="button"
                      label={x.label}
                      icon={x.icon}
                      outlined
                      className="w-full admin-panel__link-card justify-content-start"
                      onClick={() => navigate(x.to)}
                    />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="user-panel-page max-w-screen-xl mx-auto px-3 md:px-0">
      <header className="user-panel-hero border-round-xl p-4 md:p-5 mb-4">
        <div className="flex flex-column lg:flex-row lg:align-items-start lg:justify-content-between gap-3">
          <div>
            <p className="user-panel-kicker text-xs font-bold m-0 mb-2 uppercase">Hesabım</p>
            <h1 className="text-2xl md:text-3xl font-bold m-0 mb-2 app-font-display line-height-3">
              {hitapAd ? `Hoş geldiniz, ${hitapAd}` : 'Kullanıcı paneli'}
            </h1>
            <p className="m-0 text-color-secondary text-sm md:text-base line-height-3 max-w-30rem">
              Profilinizi güncelleyin; geçmiş ve güncel kiralamalarınızı tek listeden takip edin.
            </p>
          </div>
          <div className="flex flex-wrap align-items-center gap-2 shrink-0">
            <Tag
              value={`${liste.length} kiralama`}
              severity="info"
              icon="pi pi-calendar"
              className="user-panel-stat-tag font-semibold"
            />
            <Button
              type="button"
              label="Mesajlarım"
              icon="pi pi-envelope"
              outlined
              size="small"
              className="user-panel-quick-btn"
              onClick={() => navigate('/mesajlar')}
            />
          </div>
        </div>
      </header>

      {msg && (
        <Message severity="success" text={msg} className="w-full mb-3 border-round-lg" />
      )}

      <Dialog
        header={detay ? `Rezervasyon #${detay.id}` : ''}
        visible={detay !== null}
        onHide={() => setDetay(null)}
        footer={detayFooter}
        className="user-panel-detail-dialog border-round-xl overflow-hidden"
        style={{ width: 'min(520px, 95vw)' }}
        dismissableMask
        draggable={false}
      >
        {detay && (
          <div className="line-height-3">
            {detay.aracGorselUrl && (
              <img
                src={detay.aracGorselUrl}
                alt={detay.aracOzeti}
                className="w-full border-round-lg mb-3"
                style={{ maxHeight: 200, objectFit: 'cover' }}
              />
            )}
            <p className="mt-0 mb-2">
              <strong>Araç:</strong> {detay.aracOzeti}
            </p>
            <p className="m-0 mb-2">
              <strong>Başlangıç:</strong> {formatIsoTarihMetni(detay.baslangicTarihi)}
            </p>
            <p className="m-0 mb-2">
              <strong>Bitiş:</strong> {formatIsoTarihMetni(detay.bitisTarihi)}
            </p>
            <p className="m-0 mb-2">
              <strong>Gün sayısı:</strong> {detay.gunSayisi}
            </p>
            <p className="m-0 mb-2">
              <strong>Toplam:</strong>{' '}
              {detay.toplamFiyat.toLocaleString('tr-TR', {
                style: 'currency',
                currency: 'TRY',
              })}
            </p>
            <p className="m-0 mb-2 flex align-items-center gap-2 flex-wrap">
              <strong>Sigorta:</strong>
              <Tag value={sigortaGosterim(detay.sigortaKodu)} />
            </p>
            <p className="m-0 mb-2 flex align-items-center gap-2 flex-wrap">
              <strong>Durum:</strong>
              <Tag value={durumEtiketi(detay.durum)} severity={durumSeverity(detay.durum)} />
            </p>
            {detay.durum === 'Iptal' && Boolean(kiralamaIptalGerekcesiMetni(detay)) && (
              <div
                className="mb-2 p-3 border-round-lg"
                style={{ background: 'var(--surface-100)', border: '1px solid var(--surface-border)' }}
              >
                <p className="mt-0 mb-1 font-semibold text-sm">İptal gerekçesi</p>
                <p
                  className="m-0 text-sm line-height-3 text-color-secondary"
                  style={{ whiteSpace: 'pre-wrap' }}
                >
                  {kiralamaIptalGerekcesiMetni(detay)}
                </p>
              </div>
            )}
            <Divider />
            <p className="m-0 text-sm text-color-secondary">
              <strong>Oluşturulma:</strong> {olusturulmaMetni(detay.olusturulma)}
            </p>
          </div>
        )}
      </Dialog>

      <div className="grid">
        <div className="col-12 lg:col-5">
          <Card
            title={
              <span className="flex align-items-center gap-2">
                <span className="user-panel-card-ico" aria-hidden>
                  <i className="pi pi-user" />
                </span>
                Profil bilgileri
              </span>
            }
            className="user-panel-card border-round-xl shadow-2 border-none h-full"
          >
            <p className="mt-0 mb-3 text-sm text-color-secondary line-height-3">
              Kiralama süreçlerinde kullanılan ad ve ehliyet bilgisini buradan güncelleyebilirsiniz.
            </p>
            <div className="field mb-3">
              <label className="block mb-2 font-medium">Ad soyad</label>
              <InputText
                value={adSoyad}
                onChange={(e) => setAdSoyad(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="field mb-3">
              <label className="block mb-2 font-medium">E-posta</label>
              <InputText value={auth.kullanici?.email ?? ''} disabled className="w-full" />
            </div>
            <div className="field mb-3">
              <label className="block mb-2 font-medium">Ehliyet yılı</label>
              <InputNumber
                value={ehliyetYili}
                onValueChange={(e) => setEhliyetYili(Number(e.value ?? 2018))}
                className="w-full"
                inputClassName="w-full"
                useGrouping={false}
              />
            </div>
            <Button label="Kaydet" icon="pi pi-save" onClick={() => void kaydet()} />
          </Card>
        </div>
        <div className="col-12 lg:col-7">
          <Card
            title={
              <span className="flex align-items-center gap-2">
                <span className="user-panel-card-ico" aria-hidden>
                  <i className="pi pi-history" />
                </span>
                Kiralama geçmişi
              </span>
            }
            className="user-panel-card user-panel-card--table border-round-xl shadow-2 border-none h-full"
          >
            {loading ? (
              <div className="flex flex-column gap-2 py-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} height="2.35rem" borderRadius="8px" />
                ))}
              </div>
            ) : (
              <DataTable
                value={liste}
                paginator
                rows={5}
                rowsPerPageOptions={[5, 10, 20]}
                stripedRows
                size="small"
                className="user-panel-datatable"
                emptyMessage="Henüz kiralama yok. Ana sayfadan araç seçerek rezervasyon oluşturabilirsiniz."
              >
                <Column field="aracOzeti" header="Araç" style={{ minWidth: '9rem' }} />
                <Column
                  field="baslangicTarihi"
                  header="Başlangıç"
                  style={{ minWidth: '7.5rem' }}
                  body={(r: KiralamaListeOgesi) => formatIsoTarihMetni(r.baslangicTarihi)}
                />
                <Column
                  field="bitisTarihi"
                  header="Bitiş"
                  style={{ minWidth: '7.5rem' }}
                  body={(r: KiralamaListeOgesi) => formatIsoTarihMetni(r.bitisTarihi)}
                />
                <Column
                  field="toplamFiyat"
                  header="Toplam"
                  style={{ minWidth: '7rem' }}
                  body={(r: KiralamaListeOgesi) =>
                    r.toplamFiyat.toLocaleString('tr-TR', {
                      style: 'currency',
                      currency: 'TRY',
                    })
                  }
                />
                <Column
                  field="durum"
                  header="Durum"
                  style={{ minWidth: '6.5rem' }}
                  body={(r: KiralamaListeOgesi) => (
                    <Tag value={durumEtiketi(r.durum)} severity={durumSeverity(r.durum)} />
                  )}
                />
                <Column
                  header=""
                  style={{ width: '3.25rem' }}
                  body={(r: KiralamaListeOgesi) => (
                    <Button
                      type="button"
                      icon="pi pi-eye"
                      rounded
                      text
                      severity="secondary"
                      aria-label="Detay"
                      tooltip="Detay"
                      tooltipOptions={{ position: 'left' }}
                      onClick={() => setDetay(r)}
                    />
                  )}
                />
              </DataTable>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
