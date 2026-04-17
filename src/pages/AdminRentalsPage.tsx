import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { Tag } from 'primereact/tag';
import { api } from '../api/client';
import type { KiralamaListeOgesi } from '../api/types';
import { formatIsoTarihMetni } from '../utils/date';

const DURUM_ONAYLI = 'Onaylandi';

export default function AdminRentalsPage() {
  const [rows, setRows] = useState<KiralamaListeOgesi[]>([]);
  const [loading, setLoading] = useState(true);
  const [iptalAcik, setIptalAcik] = useState(false);
  const [iptalSatir, setIptalSatir] = useState<KiralamaListeOgesi | null>(null);
  const [gerekce, setGerekce] = useState('');
  const [musteriyeEkNot, setMusteriyeEkNot] = useState('');
  const [iptalYukleniyor, setIptalYukleniyor] = useState(false);
  const [iptalHata, setIptalHata] = useState<string | null>(null);
  const [iptalBasari, setIptalBasari] = useState<string | null>(null);

  const yukle = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<KiralamaListeOgesi[]>('/api/rentals/admin/all');
      setRows(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void yukle();
  }, [yukle]);

  const iptalDialogAc = (r: KiralamaListeOgesi) => {
    setIptalSatir(r);
    setGerekce('');
    setMusteriyeEkNot('');
    setIptalHata(null);
    setIptalBasari(null);
    setIptalAcik(true);
  };

  const iptalDialogKapat = () => {
    if (iptalYukleniyor) return;
    setIptalAcik(false);
    setIptalSatir(null);
    setGerekce('');
    setMusteriyeEkNot('');
    setIptalHata(null);
  };

  const iptalOnayla = async () => {
    if (!iptalSatir) return;
    const t = gerekce.trim();
    if (t.length < 3) {
      setIptalHata('İptal gerekçesi en az 3 karakter olmalıdır.');
      return;
    }
    setIptalYukleniyor(true);
    setIptalHata(null);
    setIptalBasari(null);
    try {
      const ek = musteriyeEkNot.trim();
      await api.post(`/api/rentals/admin/${iptalSatir.id}/cancel`, {
        gerekce: t,
        ...(ek ? { musteriyeEkNot: ek } : {}),
      });
      setIptalBasari('Rezervasyon iptal edildi; müşteriye bildirim gönderildi.');
      await yukle();
      setTimeout(() => {
        setIptalAcik(false);
        setIptalSatir(null);
        setGerekce('');
        setMusteriyeEkNot('');
        setIptalBasari(null);
      }, 1200);
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { mesaj?: string } } })?.response?.data?.mesaj ??
        'İptal işlemi başarısız.';
      setIptalHata(msg);
    } finally {
      setIptalYukleniyor(false);
    }
  };

  const islemSablonu = (r: KiralamaListeOgesi) => {
    if (r.durum !== DURUM_ONAYLI) {
      return <span className="text-color-secondary text-sm">—</span>;
    }
    return (
      <Button
        type="button"
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        className="admin-rental-iptal-btn"
        aria-label={`Rezervasyon #${r.id} iptal`}
        tooltip="Rezervasyonu iptal et"
        tooltipOptions={{ position: 'left' }}
        onClick={() => iptalDialogAc(r)}
      />
    );
  };

  const durumSablonu = (r: KiralamaListeOgesi) => {
    const iptal = r.durum === 'Iptal';
    return (
      <Tag
        value={iptal ? 'İptal' : 'Onaylı'}
        severity={iptal ? 'danger' : 'success'}
        className="text-xs"
      />
    );
  };

  return (
    <div className="admin-page admin-rentals-page">
      <section className="admin-page__hero border-round-xl mb-4" aria-label="Kiralama listesi">
        <div className="admin-page__hero-inner p-4 md:p-5">
          <p className="admin-dashboard__eyebrow m-0 mb-2">Yönetim</p>
          <h1 className="text-2xl md:text-3xl font-bold m-0 mb-2 app-font-display">Tüm kiralamalar</h1>
          <p className="m-0 opacity-95 text-sm md:text-base line-height-3" style={{ maxWidth: '48rem' }}>
            Onaylı rezervasyonları iptal etmek için satırdaki çöp kutusu simgesine tıklayın; müşteriye
            bildirim gider. İptal penceresinde isteğe bağlı telafi veya{' '}
            <strong>indirim kodu</strong> metni ekleyebilirsiniz — önce{' '}
            <Link to="/admin/indirim-kodlari" className="admin-rentals-inline-link">
              İndirim kodları
            </Link>{' '}
            sayfasından kod oluşturun.
          </p>
        </div>
      </section>

      {loading ? (
        <div className="admin-page__loading border-round-xl surface-card shadow-2">
          <ProgressSpinner style={{ width: 48, height: 48 }} />
        </div>
      ) : (
        <DataTable
          value={rows}
          paginator
          rows={10}
          emptyMessage="Kayıt yok."
          className="admin-rentals-table admin-page__table border-round-xl overflow-hidden shadow-2"
          stripedRows
        >
          <Column field="id" header="No" sortable style={{ width: '5rem' }} />
          <Column field="musteriAdi" header="Müşteri" />
          <Column field="musteriEmail" header="E-posta" />
          <Column field="aracOzeti" header="Araç" />
          <Column
            field="baslangicTarihi"
            header="Başlangıç"
            body={(r: KiralamaListeOgesi) => formatIsoTarihMetni(r.baslangicTarihi)}
          />
          <Column
            field="bitisTarihi"
            header="Bitiş"
            body={(r: KiralamaListeOgesi) => formatIsoTarihMetni(r.bitisTarihi)}
          />
          <Column
            field="toplamFiyat"
            header="Toplam"
            body={(r: KiralamaListeOgesi) =>
              r.toplamFiyat.toLocaleString('tr-TR', {
                style: 'currency',
                currency: 'TRY',
              })
            }
          />
          <Column field="sigortaKodu" header="Sigorta" />
          <Column field="durum" header="Durum" body={durumSablonu} style={{ width: '8rem' }} />
          <Column header="İşlem" body={islemSablonu} style={{ width: '5rem' }} />
        </DataTable>
      )}

      <Dialog
        header="Rezervasyonu iptal et"
        visible={iptalAcik}
        onHide={iptalDialogKapat}
        className="admin-rental-iptal-dialog"
        draggable={false}
        closable={!iptalYukleniyor}
        footer={
          <div className="flex flex-wrap justify-content-end gap-2">
            <Button
              type="button"
              label="Vazgeç"
              text
              disabled={iptalYukleniyor}
              onClick={iptalDialogKapat}
            />
            <Button
              type="button"
              label="İptal et"
              icon="pi pi-times"
              severity="danger"
              loading={iptalYukleniyor}
              disabled={gerekce.trim().length < 3}
              onClick={() => void iptalOnayla()}
            />
          </div>
        }
      >
        {iptalSatir && (
          <div className="line-height-3">
            <p className="mt-0 text-sm">
              <strong>#{iptalSatir.id}</strong> — {iptalSatir.aracOzeti}
              <br />
              <span className="text-color-secondary">
                {iptalSatir.musteriAdi} ({iptalSatir.musteriEmail})
              </span>
            </p>
            <label htmlFor="iptalGerekce" className="block font-medium mb-2">
              İptal gerekçesi <span className="text-red-500">*</span>
            </label>
            <InputTextarea
              id="iptalGerekce"
              value={gerekce}
              onChange={(e) => setGerekce(e.target.value)}
              rows={4}
              className="w-full"
              autoResize
              placeholder="Müşteriye gösterilecek iptal nedenini yazın (en az 3 karakter)."
              disabled={iptalYukleniyor}
            />
            <label htmlFor="iptalEkNot" className="block font-medium mb-2 mt-3">
              Müşteriye ek not / indirim kodu{' '}
              <span className="text-color-secondary font-normal">(isteğe bağlı)</span>
            </label>
            <InputTextarea
              id="iptalEkNot"
              value={musteriyeEkNot}
              onChange={(e) => setMusteriyeEkNot(e.target.value)}
              rows={3}
              className="w-full"
              autoResize
              placeholder='Örn: "Telafi olarak bir sonraki kiralamanızda TELAFI2026 kodunu kullanabilirsiniz."'
              disabled={iptalYukleniyor}
            />
            <p className="text-xs text-color-secondary m-0 mt-2">
              Bu metin gerekçenin altında, müşteri mesajında ayrı bir paragraf olarak yer alır.
            </p>
            {iptalHata && (
              <Message severity="error" text={iptalHata} className="w-full mt-3 border-round-lg" />
            )}
            {iptalBasari && (
              <Message severity="success" text={iptalBasari} className="w-full mt-3 border-round-lg" />
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
