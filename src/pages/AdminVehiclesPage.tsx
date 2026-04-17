import { useCallback, useEffect, useRef, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { InputSwitch } from 'primereact/inputswitch';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { api } from '../api/client';
import type { AracDto } from '../api/types';
import { axiosHataMetni } from '../utils/validationError';

const vites = ['Manuel', 'Otomatik'];
const yakits = ['Benzin', 'Dizel', 'Hibrit', 'Elektrik'];
const kasalar = ['Hatchback', 'Sedan', 'SUV', 'Station Wagon'];
const segments = ['Ekonomik', 'Standart', 'Lüks'];

type FormState = {
  marka: string;
  model: string;
  yil: number;
  gunlukFiyat: number;
  vitesTuru: string;
  yakitTuru: string;
  kasaTipi: string;
  segment: string;
  minimumEhliyetYili: number;
  imageUrlsText: string;
  aktifMi: boolean;
};

const empty: FormState = {
  marka: '',
  model: '',
  yil: new Date().getFullYear(),
  gunlukFiyat: 1000,
  vitesTuru: 'Otomatik',
  yakitTuru: 'Benzin',
  kasaTipi: 'Sedan',
  segment: 'Standart',
  minimumEhliyetYili: 1,
  imageUrlsText: '',
  aktifMi: true,
};

export default function AdminVehiclesPage() {
  const [rows, setRows] = useState<AracDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [dlg, setDlg] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const yukle = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<AracDto[]>('/api/vehicles/admin/all');
      setRows(data);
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
    setUploadErr(null);
    setDlg(true);
  };

  const acDuzenle = (a: AracDto) => {
    setEditId(a.id);
    setForm({
      marka: a.marka,
      model: a.model,
      yil: a.yil,
      gunlukFiyat: a.gunlukFiyat,
      vitesTuru: a.vitesTuru,
      yakitTuru: a.yakitTuru,
      kasaTipi: a.kasaTipi,
      segment: a.segment,
      minimumEhliyetYili: a.minimumEhliyetYili,
      imageUrlsText: (a.imageUrls ?? []).join('\n'),
      aktifMi: a.aktifMi,
    });
    setUploadErr(null);
    setDlg(true);
  };

  const kaydet = async () => {
    const imageUrls = form.imageUrlsText
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (imageUrls.length === 0) {
      alert('En az bir görsel ekleyin: yukarıdan yükleyin veya aşağıya URL yazın (satır başına bir adres).');
      return;
    }
    const body = {
      marka: form.marka,
      model: form.model,
      yil: form.yil,
      gunlukFiyat: form.gunlukFiyat,
      vitesTuru: form.vitesTuru,
      yakitTuru: form.yakitTuru,
      kasaTipi: form.kasaTipi,
      segment: form.segment,
      minimumEhliyetYili: form.minimumEhliyetYili,
      imageUrls,
      aktifMi: form.aktifMi,
    };
    if (editId) {
      await api.put(`/api/vehicles/${editId}`, body);
    } else {
      await api.post('/api/vehicles', body);
    }
    setDlg(false);
    await yukle();
  };

  const sil = async (id: number) => {
    if (!confirm('Aracı pasifleştirmek istiyor musunuz?')) return;
    await api.delete(`/api/vehicles/${id}`);
    await yukle();
  };

  const dosyalariYukle = useCallback(async (fileList: FileList | File[]) => {
    const arr = Array.from(fileList).filter((f) => f.size > 0);
    if (arr.length === 0) return;
    setUploading(true);
    setUploadErr(null);
    const fd = new FormData();
    for (const f of arr) fd.append('files', f);
    try {
      const { data } = await api.post<{ urls: string[] }>('/api/vehicles/upload-images', fd);
      setForm((prev) => {
        const mevcut = prev.imageUrlsText
          .split('\n')
          .map((s) => s.trim())
          .filter((s) => s.length > 0);
        const birlesik = [...mevcut, ...data.urls].join('\n');
        return { ...prev, imageUrlsText: birlesik };
      });
    } catch (e) {
      setUploadErr(axiosHataMetni(e, 'Yükleme başarısız.'));
    } finally {
      setUploading(false);
    }
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files?.length) void dosyalariYukle(e.dataTransfer.files);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const footer = (
    <div className="flex flex-wrap justify-content-end gap-2">
      <Button type="button" label="İptal" text onClick={() => setDlg(false)} />
      <Button type="button" label="Kaydet" icon="pi pi-check" onClick={kaydet} />
    </div>
  );

  return (
    <div className="admin-page">
      <section className="admin-page__hero border-round-xl mb-4" aria-label="Araç yönetimi">
        <div className="admin-page__hero-inner p-4 md:p-5 flex flex-wrap align-items-start justify-content-between gap-3">
          <div>
            <p className="admin-dashboard__eyebrow m-0 mb-2">Yönetim</p>
            <h1 className="text-2xl md:text-3xl font-bold m-0 mb-2 app-font-display">Araç filosu</h1>
            <p className="m-0 opacity-95 text-sm md:text-base line-height-3" style={{ maxWidth: '42rem' }}>
              Listelenen araçlar sitede müşterilere gösterilir. Pasifleştirilen kayıtlar rezervasyonda
              kullanılmaz; görselleri sürükleyip bırakarak veya URL ile ekleyebilirsiniz.
            </p>
          </div>
          <Button
            type="button"
            label="Yeni araç"
            icon="pi pi-plus"
            className="admin-page__cta-solid"
            onClick={acYeni}
          />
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
          dataKey="id"
          stripedRows
          emptyMessage="Kayıt yok."
          className="admin-page__table border-round-xl overflow-hidden shadow-2"
        >
          <Column field="marka" header="Marka" sortable />
          <Column field="model" header="Model" sortable />
          <Column field="gunlukFiyat" header="Günlük" sortable />
          <Column field="aktifMi" header="Aktif" body={(r: AracDto) => (r.aktifMi ? 'Evet' : 'Hayır')} />
          <Column
            header="İşlem"
            body={(r: AracDto) => (
              <div className="flex gap-2">
                <Button icon="pi pi-pencil" text onClick={() => acDuzenle(r)} />
                <Button icon="pi pi-trash" text severity="danger" onClick={() => sil(r.id)} />
              </div>
            )}
          />
        </DataTable>
      )}

      <Dialog
        header={editId ? 'Araç güncelle' : 'Yeni araç'}
        visible={dlg}
        onHide={() => setDlg(false)}
        footer={footer}
        className="admin-vehicle-dialog"
        style={{ width: 'min(640px, 95vw)' }}
        draggable={false}
        blockScroll
      >
        <div className="p-fluid admin-vehicle-form">
          <div className="admin-vehicle-form__row admin-vehicle-form__row--2">
            <div className="field">
              <label htmlFor="av-marka" className="block font-medium mb-2">
                Marka
              </label>
              <InputText
                id="av-marka"
                value={form.marka}
                onChange={(e) => setForm({ ...form, marka: e.target.value })}
                className="w-full"
              />
            </div>
            <div className="field">
              <label htmlFor="av-model" className="block font-medium mb-2">
                Model
              </label>
              <InputText
                id="av-model"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="w-full"
              />
            </div>
          </div>

          <div className="admin-vehicle-form__row admin-vehicle-form__row--3">
            <div className="field">
              <label htmlFor="av-yil" className="block font-medium mb-2">
                Yıl
              </label>
              <InputNumber
                inputId="av-yil"
                value={form.yil}
                onValueChange={(e) => setForm({ ...form, yil: Number(e.value ?? 2020) })}
                className="w-full"
                inputClassName="w-full"
                useGrouping={false}
              />
            </div>
            <div className="field">
              <label htmlFor="av-fiyat" className="block font-medium mb-2">
                Günlük fiyat
              </label>
              <InputNumber
                inputId="av-fiyat"
                value={form.gunlukFiyat}
                onValueChange={(e) => setForm({ ...form, gunlukFiyat: Number(e.value ?? 0) })}
                className="w-full"
                inputClassName="w-full"
                mode="currency"
                currency="TRY"
                locale="tr-TR"
              />
            </div>
            <div className="field">
              <label htmlFor="av-ehliyet" className="block font-medium mb-2">
                Min. ehliyet (yıl)
              </label>
              <InputNumber
                inputId="av-ehliyet"
                value={form.minimumEhliyetYili}
                onValueChange={(e) =>
                  setForm({ ...form, minimumEhliyetYili: Number(e.value ?? 0) })
                }
                className="w-full"
                inputClassName="w-full"
              />
            </div>
          </div>

          <div className="admin-vehicle-form__row admin-vehicle-form__row--2">
            <div className="field">
              <label htmlFor="av-vites" className="block font-medium mb-2">
                Vites
              </label>
              <Dropdown
                inputId="av-vites"
                value={form.vitesTuru}
                options={vites}
                onChange={(e) => setForm({ ...form, vitesTuru: e.value })}
                className="w-full"
              />
            </div>
            <div className="field">
              <label htmlFor="av-yakit" className="block font-medium mb-2">
                Yakıt
              </label>
              <Dropdown
                inputId="av-yakit"
                value={form.yakitTuru}
                options={yakits}
                onChange={(e) => setForm({ ...form, yakitTuru: e.value })}
                className="w-full"
              />
            </div>
          </div>

          <div className="admin-vehicle-form__row admin-vehicle-form__row--2">
            <div className="field">
              <label htmlFor="av-kasa" className="block font-medium mb-2">
                Kasa
              </label>
              <Dropdown
                inputId="av-kasa"
                value={form.kasaTipi}
                options={kasalar}
                onChange={(e) => setForm({ ...form, kasaTipi: e.value })}
                className="w-full"
              />
            </div>
            <div className="field">
              <label htmlFor="av-segment" className="block font-medium mb-2">
                Segment
              </label>
              <Dropdown
                inputId="av-segment"
                value={form.segment}
                options={segments}
                onChange={(e) => setForm({ ...form, segment: e.value })}
                className="w-full"
              />
            </div>
          </div>

          <div className="field">
            <span className="block font-medium mb-2">Araç görselleri</span>
            <p className="text-xs text-color-secondary m-0 mb-2 line-height-3">
              Görüntüleri buraya sürükleyip bırakın veya dosya seçin (jpg, png, gif, webp; dosya başına en fazla 5
              MB). İsterseniz aşağıdaki alana doğrudan internet adresi de yazabilirsiniz; her satır bir resim,
              sıra kapak görselinden başlar.
            </p>
            {uploadErr && (
              <Message severity="error" text={uploadErr} className="w-full mb-2 border-round-lg" />
            )}
            <div
              className="admin-vehicle-dropzone border-round-lg p-4 mb-3"
              onDrop={onDrop}
              onDragOver={onDragOver}
              role="presentation"
            >
              <div className="flex flex-column align-items-center gap-2 text-center">
                <i className="pi pi-cloud-upload text-4xl text-color-secondary" aria-hidden />
                <span className="text-sm text-color-secondary">
                  Sürükleyip bırakın veya bilgisayardan seçin
                </span>
                <div className="flex flex-wrap gap-2 justify-content-center">
                  <Button
                    type="button"
                    label="Dosya seç"
                    icon="pi pi-images"
                    size="small"
                    outlined
                    loading={uploading}
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                  />
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) void dosyalariYukle(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>
            {uploading && (
              <div className="flex align-items-center gap-2 mb-2">
                <ProgressSpinner style={{ width: 28, height: 28 }} />
                <span className="text-sm text-color-secondary">Görseller yükleniyor…</span>
              </div>
            )}
            <label htmlFor="av-urls" className="block font-medium mb-2">
              Veya görsel URL&apos;leri (her satır bir adres)
            </label>
            <InputTextarea
              id="av-urls"
              value={form.imageUrlsText}
              onChange={(e) => setForm({ ...form, imageUrlsText: e.target.value })}
              className="w-full"
              rows={5}
              placeholder="https://..."
            />
          </div>

          <div className="field flex align-items-center gap-2 mb-0">
            <InputSwitch
              inputId="av-aktif"
              checked={form.aktifMi}
              onChange={(e) => setForm({ ...form, aktifMi: e.value ?? false })}
            />
            <label htmlFor="av-aktif" className="m-0 cursor-pointer font-medium">
              Aktif
            </label>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
