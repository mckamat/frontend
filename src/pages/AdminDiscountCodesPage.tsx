import { useCallback, useEffect, useMemo, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { InputSwitch } from 'primereact/inputswitch';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import { api } from '../api/client';
import type { IndirimKoduDto, IndirimTipi } from '../api/types';
import { parseApiDateTimeUtc } from '../utils/date';
import { axiosHataMetni } from '../utils/validationError';

const tipSecenekleri: { label: string; value: IndirimTipi }[] = [
  { label: 'Yüzde (%)', value: 'Yuzde' },
  { label: 'Sabit tutar (₺)', value: 'SabitTutar' },
];

function addGun(d: Date, gun: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + gun);
  return x;
}

type FormState = {
  kod: string;
  aciklama: string;
  indirimTipi: IndirimTipi;
  indirimDegeri: number;
  minSepetTutari: number | null;
  maxIndirimTutari: number | null;
  gecerlilikBaslangic: Date;
  gecerlilikBitis: Date;
  aktifMi: boolean;
  toplamKullanimLimiti: number | null;
  kullaniciBasiLimit: number | null;
};

function varsayilanForm(): FormState {
  const bas = new Date();
  return {
    kod: '',
    aciklama: '',
    indirimTipi: 'Yuzde',
    indirimDegeri: 10,
    minSepetTutari: null,
    maxIndirimTutari: null,
    gecerlilikBaslangic: bas,
    gecerlilikBitis: addGun(bas, 30),
    aktifMi: true,
    toplamKullanimLimiti: null,
    kullaniciBasiLimit: null,
  };
}

function dtoToForm(x: IndirimKoduDto): FormState {
  return {
    kod: x.kod,
    aciklama: x.aciklama ?? '',
    indirimTipi: x.indirimTipi,
    indirimDegeri: Number(x.indirimDegeri),
    minSepetTutari: x.minSepetTutari,
    maxIndirimTutari: x.maxIndirimTutari,
    gecerlilikBaslangic: parseApiDateTimeUtc(x.gecerlilikBaslangic),
    gecerlilikBitis: parseApiDateTimeUtc(x.gecerlilikBitis),
    aktifMi: x.aktifMi,
    toplamKullanimLimiti: x.toplamKullanimLimiti,
    kullaniciBasiLimit: x.kullaniciBasiLimit,
  };
}

function indirimOzeti(r: IndirimKoduDto): string {
  if (r.indirimTipi === 'Yuzde') return `%${r.indirimDegeri}`;
  return `${Number(r.indirimDegeri).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺`;
}

function tarihKisa(iso: string): string {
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

export default function AdminDiscountCodesPage() {
  const [rows, setRows] = useState<IndirimKoduDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [dlg, setDlg] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(varsayilanForm);
  const [banner, setBanner] = useState<string | null>(null);

  const yukle = useCallback(async () => {
    setLoading(true);
    setBanner(null);
    try {
      const { data } = await api.get<IndirimKoduDto[]>('/api/admin/discount-codes');
      setRows(data);
    } catch (e) {
      setBanner(axiosHataMetni(e, 'İndirim kodları yüklenemedi.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void yukle();
  }, [yukle]);

  const acYeni = () => {
    setEditId(null);
    setForm(varsayilanForm());
    setBanner(null);
    setDlg(true);
  };

  const acDuzenle = (x: IndirimKoduDto) => {
    setEditId(x.id);
    setForm(dtoToForm(x));
    setBanner(null);
    setDlg(true);
  };

  const formGecerli = useMemo(() => {
    if (!form.kod.trim()) return false;
    if (form.gecerlilikBitis <= form.gecerlilikBaslangic) return false;
    if (form.indirimTipi === 'Yuzde' && (form.indirimDegeri < 0 || form.indirimDegeri > 100))
      return false;
    if (form.indirimTipi === 'SabitTutar' && form.indirimDegeri < 0) return false;
    return true;
  }, [form]);

  const kaydet = async () => {
    setBanner(null);
    if (!formGecerli) {
      setBanner('Kodu girin; bitiş tarihi başlangıçtan sonra olmalı; yüzde 0–100 arası olmalıdır.');
      return;
    }
    const body = {
      kod: form.kod.trim(),
      aciklama: form.aciklama.trim() || null,
      indirimTipi: form.indirimTipi,
      indirimDegeri: form.indirimDegeri,
      minSepetTutari: form.minSepetTutari,
      maxIndirimTutari: form.maxIndirimTutari,
      gecerlilikBaslangic: form.gecerlilikBaslangic,
      gecerlilikBitis: form.gecerlilikBitis,
      aktifMi: form.aktifMi,
      toplamKullanimLimiti: form.toplamKullanimLimiti,
      kullaniciBasiLimit: form.kullaniciBasiLimit,
    };
    try {
      if (editId) {
        await api.put(`/api/admin/discount-codes/${editId}`, body);
      } else {
        await api.post('/api/admin/discount-codes', body);
      }
      setDlg(false);
      await yukle();
    } catch (e) {
      setBanner(axiosHataMetni(e, 'Kayıt başarısız.'));
    }
  };

  const sil = async (id: number) => {
    if (
      !confirm(
        'Bu indirim kodunu silmek istiyor musunuz? Daha önce kullanılmışsa silinemez; pasifleştirmeyi deneyin.'
      )
    )
      return;
    setBanner(null);
    try {
      await api.delete(`/api/admin/discount-codes/${id}`);
      await yukle();
    } catch (e) {
      setBanner(axiosHataMetni(e, 'Silinemedi.'));
    }
  };

  const footer = (
    <div className="flex flex-wrap justify-content-end gap-2">
      <Button type="button" label="Kapat" text onClick={() => setDlg(false)} />
      <Button
        type="button"
        label={editId ? 'Güncelle' : 'Kaydet'}
        icon="pi pi-check"
        onClick={() => void kaydet()}
        disabled={!formGecerli}
      />
    </div>
  );

  return (
    <div className="admin-page admin-discount-page">
      <section className="admin-page__hero border-round-xl mb-4" aria-label="İndirim kodları">
        <div className="admin-page__hero-inner p-4 md:p-5 flex flex-wrap align-items-start justify-content-between gap-3">
          <div>
            <p className="admin-dashboard__eyebrow m-0 mb-2">Yönetim</p>
            <h1 className="text-2xl md:text-3xl font-bold m-0 mb-2 app-font-display">İndirim kodları</h1>
            <p className="m-0 opacity-95 text-sm md:text-base line-height-3 max-w-screen-md">
              Tüm filoda geçerli kodlar tanımlayın. Müşteriler kiralama sırasında kodu girerek indirimden
              yararlanır. Rezervasyon iptalinde müşteriye telafi metni veya kod önerisi için{' '}
              <strong>Tüm kiralamalar</strong> ekranındaki iptal penceresini kullanın.
            </p>
          </div>
          <Button
            type="button"
            label="Yeni kod"
            icon="pi pi-plus"
            className="admin-page__cta-solid"
            onClick={acYeni}
          />
        </div>
      </section>

      {banner && (
        <Message severity="error" text={banner} className="w-full mb-3 border-round-lg" />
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
          emptyMessage="Henüz indirim kodu yok."
          className="admin-discount-table admin-page__table border-round-xl overflow-hidden shadow-2"
          stripedRows
        >
          <Column field="kod" header="Kod" sortable style={{ fontWeight: 700 }} />
          <Column header="İndirim" body={(r: IndirimKoduDto) => indirimOzeti(r)} />
          <Column
            header="Geçerlilik"
            body={(r: IndirimKoduDto) => (
              <span className="text-sm">
                {tarihKisa(r.gecerlilikBaslangic)} → {tarihKisa(r.gecerlilikBitis)}
              </span>
            )}
          />
          <Column
            header="Durum"
            body={(r: IndirimKoduDto) => (
              <Tag value={r.aktifMi ? 'Aktif' : 'Pasif'} severity={r.aktifMi ? 'success' : 'secondary'} />
            )}
          />
          <Column
            header="Limit"
            body={(r: IndirimKoduDto) => (
              <span className="text-sm line-height-3">
                Toplam: {r.toplamKullanimLimiti ?? '∞'}
                <br />
                Kullanıcı başı: {r.kullaniciBasiLimit ?? '—'}
              </span>
            )}
          />
          <Column
            header=""
            style={{ width: '8rem' }}
            body={(r: IndirimKoduDto) => (
              <div className="flex gap-1">
                <Button
                  type="button"
                  icon="pi pi-pencil"
                  rounded
                  text
                  severity="secondary"
                  aria-label="Düzenle"
                  onClick={() => acDuzenle(r)}
                />
                <Button
                  type="button"
                  icon="pi pi-trash"
                  rounded
                  text
                  severity="danger"
                  aria-label="Sil"
                  onClick={() => void sil(r.id)}
                />
              </div>
            )}
          />
        </DataTable>
      )}

      <Dialog
        header={editId ? 'İndirim kodunu düzenle' : 'Yeni indirim kodu'}
        visible={dlg}
        onHide={() => setDlg(false)}
        footer={footer}
        className="admin-discount-dialog"
        draggable={false}
        blockScroll
      >
        <div className="flex flex-column gap-3">
          <div className="grid">
            <div className="col-12 md:col-6">
              <label htmlFor="dc-kod" className="block font-medium mb-2">
                Kod <span className="text-red-500">*</span>
              </label>
              <InputText
                id="dc-kod"
                value={form.kod}
                onChange={(e) => setForm((f) => ({ ...f, kod: e.target.value }))}
                className="w-full"
                placeholder="Örn. YAZ2026"
                maxLength={50}
              />
            </div>
            <div className="col-12 md:col-6">
              <label htmlFor="dc-tip" className="block font-medium mb-2">
                İndirim tipi
              </label>
              <Dropdown
                id="dc-tip"
                value={form.indirimTipi}
                options={tipSecenekleri}
                onChange={(e) => {
                  const v = e.value as IndirimTipi;
                  setForm((f) => ({
                    ...f,
                    indirimTipi: v,
                    ...(v === 'SabitTutar' ? { maxIndirimTutari: null } : {}),
                  }));
                }}
                className="w-full"
              />
            </div>
            <div className="col-12 md:col-6">
              <label htmlFor="dc-deger" className="block font-medium mb-2">
                {form.indirimTipi === 'Yuzde' ? 'Yüzde' : 'Tutar (₺)'}
              </label>
              <InputNumber
                id="dc-deger"
                value={form.indirimDegeri}
                onValueChange={(e) => setForm((f) => ({ ...f, indirimDegeri: e.value ?? 0 }))}
                className="w-full"
                min={0}
                max={form.indirimTipi === 'Yuzde' ? 100 : undefined}
                minFractionDigits={form.indirimTipi === 'Yuzde' ? 0 : 0}
                maxFractionDigits={form.indirimTipi === 'Yuzde' ? 2 : 2}
                suffix={form.indirimTipi === 'Yuzde' ? ' %' : ' ₺'}
              />
            </div>
            {form.indirimTipi === 'Yuzde' && (
              <div className="col-12 md:col-6">
                <label htmlFor="dc-max" className="block font-medium mb-2">
                  Max. indirim (₺){' '}
                  <span className="text-color-secondary font-normal text-sm">(tavan)</span>
                </label>
                <InputNumber
                  id="dc-max"
                  value={form.maxIndirimTutari}
                  onValueChange={(e) => setForm((f) => ({ ...f, maxIndirimTutari: e.value ?? null }))}
                  className="w-full"
                  min={0}
                  mode="decimal"
                  suffix=" ₺"
                  placeholder="Boş = sınır yok"
                />
              </div>
            )}
            <div className="col-12 md:col-6">
              <label htmlFor="dc-min" className="block font-medium mb-2">
                Min. sepet (₺)
              </label>
              <InputNumber
                id="dc-min"
                value={form.minSepetTutari}
                onValueChange={(e) => setForm((f) => ({ ...f, minSepetTutari: e.value ?? null }))}
                className="w-full"
                min={0}
                mode="decimal"
                suffix=" ₺"
              />
            </div>
            <div className="col-12 md:col-6">
              <label htmlFor="dc-toplam" className="block font-medium mb-2">
                Toplam kullanım limiti
              </label>
              <InputNumber
                id="dc-toplam"
                value={form.toplamKullanimLimiti}
                onValueChange={(e) => setForm((f) => ({ ...f, toplamKullanimLimiti: e.value ?? null }))}
                className="w-full"
                min={1}
                placeholder="Boş = sınırsız"
                useGrouping={false}
              />
            </div>
            <div className="col-12 md:col-6">
              <label htmlFor="dc-kull" className="block font-medium mb-2">
                Kullanıcı başı limit
              </label>
              <InputNumber
                id="dc-kull"
                value={form.kullaniciBasiLimit}
                onValueChange={(e) => setForm((f) => ({ ...f, kullaniciBasiLimit: e.value ?? null }))}
                className="w-full"
                min={1}
                placeholder="Boş = limit yok; 1 = tek kullanım"
                useGrouping={false}
              />
            </div>
            <div className="col-12 md:col-6">
              <label htmlFor="dc-bas" className="block font-medium mb-2">
                Geçerlilik başlangıcı
              </label>
              <Calendar
                id="dc-bas"
                value={form.gecerlilikBaslangic}
                onChange={(e) => {
                  const v = e.value;
                  if (v instanceof Date) setForm((f) => ({ ...f, gecerlilikBaslangic: v }));
                }}
                className="w-full"
                showTime
                hourFormat="24"
                dateFormat="dd/mm/yy"
                locale="tr"
              />
            </div>
            <div className="col-12 md:col-6">
              <label htmlFor="dc-bit" className="block font-medium mb-2">
                Geçerlilik bitişi
              </label>
              <Calendar
                id="dc-bit"
                value={form.gecerlilikBitis}
                onChange={(e) => {
                  const v = e.value;
                  if (v instanceof Date) setForm((f) => ({ ...f, gecerlilikBitis: v }));
                }}
                className="w-full"
                showTime
                hourFormat="24"
                dateFormat="dd/mm/yy"
                locale="tr"
              />
            </div>
            <div className="col-12">
              <label htmlFor="dc-aciklama" className="block font-medium mb-2">
                Açıklama
              </label>
              <InputTextarea
                id="dc-aciklama"
                value={form.aciklama}
                onChange={(e) => setForm((f) => ({ ...f, aciklama: e.target.value }))}
                className="w-full"
                rows={2}
                maxLength={500}
                autoResize
                placeholder="İç not (müşteri görmez)"
              />
            </div>
            <div className="col-12 flex align-items-center gap-3">
              <InputSwitch
                inputId="dc-aktif"
                checked={form.aktifMi}
                onChange={(e) => setForm((f) => ({ ...f, aktifMi: Boolean(e.value) }))}
              />
              <label htmlFor="dc-aktif" className="m-0 cursor-pointer">
                Kod aktif (pasif kodlar uygulanmaz)
              </label>
            </div>
          </div>
          <Divider className="my-0" />
          <p className="m-0 text-sm text-color-secondary">
            Yüzde indirimde isteğe bağlı <strong>max. indirim</strong>, hesaplanan tutarı tavanlar.
            Kullanıcı başı <strong>1</strong>, aynı hesabın kodu bir kez kullanması anlamına gelir.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
