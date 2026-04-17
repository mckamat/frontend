import { useCallback, useEffect, useMemo, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { api } from '../api/client';
import type { IletisimMesajiDto } from '../api/types';
import { parseApiDateTimeUtc } from '../utils/date';
import { axiosHataMetni } from '../utils/validationError';

const ONIZLEME_UZUNLUK = 96;

function formatTarihSaat(iso: string): string {
  const d = parseApiDateTimeUtc(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function mesajOnizleme(m: string): string {
  const t = m.replace(/\s+/g, ' ').trim();
  if (t.length <= ONIZLEME_UZUNLUK) return t;
  return `${t.slice(0, ONIZLEME_UZUNLUK)}…`;
}

function basHarfler(ad: string): string {
  const p = ad.trim().split(/\s+/).filter(Boolean);
  if (p.length === 0) return '?';
  if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
  return (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

function avatarTon(ad: string): number {
  let h = 0;
  for (let i = 0; i < ad.length; i++) h = (h + ad.charCodeAt(i) * (i + 1)) % 360;
  return h;
}

export default function AdminContactMessagesPage() {
  const [rows, setRows] = useState<IletisimMesajiDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [arama, setArama] = useState('');
  const [secilen, setSecilen] = useState<IletisimMesajiDto | null>(null);

  const yukle = useCallback(async () => {
    setLoading(true);
    setHata(null);
    try {
      const { data } = await api.get<IletisimMesajiDto[]>('/api/admin/contact-messages');
      setRows(data);
    } catch (e: unknown) {
      setHata(axiosHataMetni(e, 'Mesajlar yüklenemedi.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void yukle();
  }, [yukle]);

  const filtreli = useMemo(() => {
    const q = arama.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        String(r.id).includes(q) ||
        r.adSoyad.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.konu.toLowerCase().includes(q) ||
        r.mesaj.toLowerCase().includes(q)
    );
  }, [rows, arama]);

  const konuSablonu = (r: IletisimMesajiDto) => (
    <span className="admin-contact-konu" title={r.konu}>
      {r.konu.length > 42 ? `${r.konu.slice(0, 40)}…` : r.konu}
    </span>
  );

  const onizlemeSablonu = (r: IletisimMesajiDto) => (
    <span className="admin-contact-preview">{mesajOnizleme(r.mesaj)}</span>
  );

  const idSablonu = (r: IletisimMesajiDto) => (
    <span className="admin-contact-id-chip font-mono">{r.id}</span>
  );

  const tarihSablonu = (r: IletisimMesajiDto) => (
    <span className="admin-contact-date">
      <i className="pi pi-clock admin-contact-date__icon" aria-hidden />
      {formatTarihSaat(r.createdAt)}
    </span>
  );

  const gonderenSablonu = (r: IletisimMesajiDto) => (
    <div className="admin-contact-sender">
      <span
        className="admin-contact-avatar"
        style={{ ['--ac-hue' as string]: String(avatarTon(r.adSoyad)) }}
        aria-hidden
      >
        {basHarfler(r.adSoyad)}
      </span>
      <span className="admin-contact-sender__name">{r.adSoyad}</span>
    </div>
  );

  const islemSablonu = (r: IletisimMesajiDto) => (
    <Button
      type="button"
      label="Oku"
      icon="pi pi-arrow-right"
      iconPos="right"
      size="small"
      className="admin-contact-open-btn"
      onClick={() => setSecilen(r)}
    />
  );

  const listeBos = !loading && filtreli.length === 0;
  const hicKayitYok = rows.length === 0;

  return (
    <div className="admin-page admin-contact-messages-page">
      <section
        className="admin-page__hero admin-contact-hero border-round-2xl mb-4"
        aria-label="İletişim mesajları"
      >
        <div className="admin-page__hero-inner p-4 md:p-5 lg:p-6">
          <div className="grid align-items-center">
            <div className="col-12 xl:col-8">
              <div className="flex align-items-start gap-3 md:gap-4">
                <div className="admin-contact-hero__badge flex-shrink-0" aria-hidden>
                  <i className="pi pi-inbox" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="admin-dashboard__eyebrow m-0 mb-2">Yönetim · gelen kutusu</p>
                  <h1 className="text-2xl md:text-4xl font-bold m-0 mb-3 app-font-display admin-contact-hero__title">
                    İletişim mesajları
                  </h1>
                  <p className="m-0 opacity-95 text-sm md:text-base line-height-3 admin-contact-hero__lead">
                    <strong className="font-semibold">Bize ulaşın</strong> formundan gelen talepler burada toplanır.
                    En yeni kayıtlar üstte; aşağıdaki arama ile gönderen veya konuya göre süzebilirsiniz.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-12 xl:col-4 mt-4 xl:mt-0">
              <div className="admin-contact-stats flex flex-wrap gap-2 justify-content-start xl:justify-content-end">
                <div className="admin-contact-stat">
                  <span className="admin-contact-stat__label">Toplam</span>
                  <span className="admin-contact-stat__value">{rows.length}</span>
                </div>
                <div className="admin-contact-stat admin-contact-stat--accent">
                  <span className="admin-contact-stat__label">Görünen</span>
                  <span className="admin-contact-stat__value">{filtreli.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {hata && <Message severity="error" text={hata} className="w-full mb-3 border-round-xl" />}

      <div className="admin-contact-toolbar flex flex-column sm:flex-row gap-3 align-items-stretch sm:align-items-center justify-content-between mb-4">
        <div className="admin-contact-search flex align-items-center flex-1 w-full">
          <i className="pi pi-search admin-contact-search__icon" aria-hidden />
          <InputText
            value={arama}
            onChange={(e) => setArama(e.target.value)}
            placeholder="Ad, e-posta, konu veya mesaj içinde ara…"
            className="w-full admin-contact-search__input"
          />
        </div>
        <Button
          type="button"
          label="Yenile"
          icon="pi pi-refresh"
          className="admin-contact-refresh"
          onClick={() => void yukle()}
          disabled={loading}
        />
      </div>

      {loading ? (
        <div className="admin-contact-loading border-round-2xl surface-card shadow-2">
          <ProgressSpinner style={{ width: 52, height: 52 }} strokeWidth="3" animationDuration=".8s" />
          <p className="m-0 mt-3 text-color-secondary text-sm font-medium">Mesajlar yükleniyor…</p>
        </div>
      ) : listeBos ? (
        <div className="admin-contact-empty border-round-2xl text-center">
          <div className="admin-contact-empty__icon" aria-hidden>
            <i className="pi pi-inbox" />
          </div>
          <h2 className="text-xl font-bold m-0 mb-2 app-font-display">
            {hicKayitYok ? 'Henüz mesaj yok' : 'Sonuç bulunamadı'}
          </h2>
          <p className="m-0 text-color-secondary line-height-3 mx-auto admin-contact-empty__text">
            {hicKayitYok
              ? 'Ziyaretçiler iletişim formunu doldurduğunda kayıtlar burada listelenir.'
              : 'Farklı anahtar kelimeler deneyin veya aramayı temizleyin.'}
          </p>
          {!hicKayitYok && arama.trim() && (
            <Button
              type="button"
              label="Aramayı temizle"
              className="mt-4"
              text
              onClick={() => setArama('')}
            />
          )}
        </div>
      ) : (
        <div className="admin-contact-table-wrap border-round-2xl overflow-hidden shadow-2">
          <DataTable
            value={filtreli}
            paginator
            rows={12}
            rowsPerPageOptions={[12, 24, 48]}
            className="admin-contact-table admin-page__table"
            stripedRows
            rowClassName={() => 'admin-contact-row'}
          >
            <Column field="id" header="#" sortable style={{ width: '5rem' }} body={idSablonu} />
            <Column
              field="createdAt"
              header="Tarih"
              sortable
              sortField="createdAt"
              body={tarihSablonu}
              style={{ width: '12rem' }}
            />
            <Column field="adSoyad" header="Gönderen" sortable body={gonderenSablonu} />
            <Column
              field="email"
              header="E-posta"
              body={(r: IletisimMesajiDto) => (
                <a href={`mailto:${encodeURIComponent(r.email)}`} className="admin-contact-mail-link">
                  {r.email}
                </a>
              )}
            />
            <Column field="konu" header="Konu" sortable body={konuSablonu} />
            <Column header="Önizleme" body={onizlemeSablonu} className="hidden md:table-cell" />
            <Column header="" body={islemSablonu} style={{ width: '7.5rem' }} />
          </DataTable>
        </div>
      )}

      <Dialog
        header={
          secilen ? (
            <div className="admin-contact-dialog-head">
              <span className="admin-contact-dialog-head__icon" aria-hidden>
                <i className="pi pi-envelope" />
              </span>
              <div className="min-w-0">
                <span className="admin-contact-dialog-head__eyebrow">Gelen mesaj</span>
                <span className="admin-contact-dialog-head__title">#{secilen.id}</span>
                <span className="admin-contact-dialog-head__sub">{formatTarihSaat(secilen.createdAt)}</span>
              </div>
            </div>
          ) : null
        }
        visible={!!secilen}
        onHide={() => setSecilen(null)}
        className="admin-contact-dialog"
        draggable={false}
        style={{ width: 'min(42rem, 96vw)' }}
        footer={
          <div className="admin-contact-dialog-footer flex flex-wrap justify-content-end gap-2">
            <Button
              type="button"
              label="Kapat"
              icon="pi pi-times"
              text
              severity="secondary"
              onClick={() => setSecilen(null)}
            />
            {secilen && (
              <Button
                type="button"
                label="Yanıtla"
                icon="pi pi-send"
                className="admin-contact-reply-btn"
                onClick={() =>
                  window.open(
                    `mailto:${encodeURIComponent(secilen.email)}?subject=${encodeURIComponent(`Re: ${secilen.konu}`)}`,
                    '_blank'
                  )
                }
              />
            )}
          </div>
        }
      >
        {secilen && (
          <div className="admin-contact-dialog-body">
            <div className="admin-contact-meta-grid">
              <div className="admin-contact-meta-card">
                <span className="admin-contact-meta-card__label">Gönderen</span>
                <div className="flex align-items-center gap-2 mt-2">
                  <span
                    className="admin-contact-avatar admin-contact-avatar--lg"
                    style={{ ['--ac-hue' as string]: String(avatarTon(secilen.adSoyad)) }}
                  >
                    {basHarfler(secilen.adSoyad)}
                  </span>
                  <span className="font-semibold text-lg m-0">{secilen.adSoyad}</span>
                </div>
              </div>
              <div className="admin-contact-meta-card">
                <span className="admin-contact-meta-card__label">E-posta</span>
                <a href={`mailto:${encodeURIComponent(secilen.email)}`} className="admin-contact-mail-link mt-2 inline-block">
                  {secilen.email}
                </a>
              </div>
              <div className="admin-contact-meta-card admin-contact-meta-card--wide">
                <span className="admin-contact-meta-card__label">Konu</span>
                <p className="m-0 mt-2 font-medium line-height-3">{secilen.konu}</p>
              </div>
            </div>
            <div className="admin-contact-bubble">
              <span className="admin-contact-bubble__label">Mesaj</span>
              <p className="admin-contact-bubble__text m-0 white-space-pre-wrap">{secilen.mesaj}</p>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
