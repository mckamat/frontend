import { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { api } from '../api/client';
import type { EkstraDto } from '../api/types';
import { axiosHataMetni } from '../utils/validationError';

type FormState = {
  kod: string;
  ad: string;
  gunlukFiyat: number;
};

const empty: FormState = {
  kod: '',
  ad: '',
  gunlukFiyat: 0,
};

export default function AdminExtrasPage() {
  const [rows, setRows] = useState<EkstraDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [dlg, setDlg] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [banner, setBanner] = useState<string | null>(null);

  const yukle = async () => {
    setLoading(true);
    setBanner(null);
    try {
      const { data } = await api.get<EkstraDto[]>('/api/admin/extras');
      setRows(data);
    } catch (e) {
      setBanner(axiosHataMetni(e, 'Ekstralar yüklenemedi.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void yukle();
  }, []);

  const acYeni = () => {
    setEditId(null);
    setForm(empty);
    setBanner(null);
    setDlg(true);
  };

  const acDuzenle = (x: EkstraDto) => {
    setEditId(x.id);
    setForm({
      kod: x.kod,
      ad: x.ad,
      gunlukFiyat: Number(x.gunlukFiyat),
    });
    setBanner(null);
    setDlg(true);
  };

  const kaydet = async () => {
    setBanner(null);
    const body = {
      kod: form.kod.trim(),
      ad: form.ad.trim(),
      gunlukFiyat: form.gunlukFiyat,
    };
    try {
      if (editId) {
        await api.put(`/api/admin/extras/${editId}`, body);
      } else {
        await api.post('/api/admin/extras', body);
      }
      setDlg(false);
      await yukle();
    } catch (e) {
      setBanner(axiosHataMetni(e, 'Kayıt başarısız.'));
    }
  };

  const sil = async (id: number) => {
    if (!confirm('Bu ekstrayı silmek istiyor musunuz? Kiralamada kullanılıyorsa silinemez.')) return;
    setBanner(null);
    try {
      await api.delete(`/api/admin/extras/${id}`);
      await yukle();
    } catch (e) {
      setBanner(axiosHataMetni(e, 'Silinemedi.'));
    }
  };

  const footer = (
    <div>
      <Button label="İptal" text onClick={() => setDlg(false)} />
      <Button label="Kaydet" icon="pi pi-check" onClick={kaydet} />
    </div>
  );

  return (
    <div className="admin-page">
      <section className="admin-page__hero border-round-xl mb-4" aria-label="Ekstra yönetimi">
        <div className="admin-page__hero-inner p-4 md:p-5 flex flex-wrap align-items-start justify-content-between gap-3">
          <div>
            <p className="admin-dashboard__eyebrow m-0 mb-2">Yönetim</p>
            <h1 className="text-2xl md:text-3xl font-bold m-0 mb-2 app-font-display">Ekstralar</h1>
            <p className="m-0 opacity-95 text-sm md:text-base line-height-3" style={{ maxWidth: '40rem' }}>
              Navigasyon, çocuk koltuğu gibi günlük ücretli seçenekleri buradan tanımlayın; müşteri kiralama
              akışında listelenir.
            </p>
          </div>
          <Button
            type="button"
            label="Yeni ekstra"
            icon="pi pi-plus"
            className="admin-page__cta-solid"
            onClick={acYeni}
          />
        </div>
      </section>

      {banner && (
        <Message severity="error" text={banner} className="mb-3 w-full border-round-lg" />
      )}

      {loading ? (
        <div className="admin-page__loading border-round-xl surface-card shadow-2">
          <ProgressSpinner style={{ width: 48, height: 48 }} />
        </div>
      ) : (
        <DataTable
          value={rows}
          paginator
          rows={10}
          dataKey="id"
          emptyMessage="Kayıt yok."
          stripedRows
          className="admin-page__table border-round-xl overflow-hidden shadow-2"
        >
          <Column field="kod" header="Kod" sortable />
          <Column field="ad" header="Ad" sortable />
          <Column
            field="gunlukFiyat"
            header="Günlük fiyat (₺)"
            sortable
            body={(r: EkstraDto) =>
              Number(r.gunlukFiyat).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
            }
          />
          <Column
            header="İşlem"
            body={(r: EkstraDto) => (
              <div className="flex gap-2">
                <Button icon="pi pi-pencil" text onClick={() => acDuzenle(r)} />
                <Button icon="pi pi-trash" text severity="danger" onClick={() => sil(r.id)} />
              </div>
            )}
          />
        </DataTable>
      )}

      <Dialog
        header={editId ? 'Ekstra güncelle' : 'Yeni ekstra'}
        visible={dlg}
        onHide={() => setDlg(false)}
        footer={footer}
        style={{ width: 'min(480px, 95vw)' }}
      >
        <div className="grid">
          <div className="col-12 md:col-6">
            <label className="block mb-2">Kod</label>
            <InputText
              value={form.kod}
              onChange={(e) => setForm({ ...form, kod: e.target.value })}
              className="w-full"
              placeholder="örn. NAV"
            />
          </div>
          <div className="col-12 md:col-6">
            <label className="block mb-2">Ad</label>
            <InputText
              value={form.ad}
              onChange={(e) => setForm({ ...form, ad: e.target.value })}
              className="w-full"
              placeholder="Görünen ad"
            />
          </div>
          <div className="col-12">
            <label className="block mb-2">Günlük fiyat</label>
            <InputNumber
              value={form.gunlukFiyat}
              onValueChange={(e) => setForm({ ...form, gunlukFiyat: Number(e.value ?? 0) })}
              className="w-full"
              mode="currency"
              currency="TRY"
              locale="tr-TR"
              min={0}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
