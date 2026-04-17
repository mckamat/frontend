import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import { Divider } from 'primereact/divider';
import { Tag } from 'primereact/tag';
import { InputText } from 'primereact/inputtext';
import { Dialog } from 'primereact/dialog';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactCreditCards from 'react-19-credit-card';
import 'react-19-credit-card/dist/es/index.css';
import { api } from '../api/client';
import { useRentalDraft } from '../context/RentalDraftContext';
import { toIsoDate, formatIsoTarihMetni } from '../utils/date';
import {
  rakamlariAl,
  sonKullanmaGecerli,
  kartSahibiGecerli,
  cvvGecerli,
} from '../utils/mockPayment';
import { useAuth } from '../context/AuthContext';
import { aracKapakUrl, type KatalogYaniti, type MockOdemeYaniti } from '../api/types';

function apiHataMesaji(e: unknown, varsayilan: string): string {
  const m = (e as { response?: { data?: { mesaj?: string } } })?.response?.data?.mesaj;
  return typeof m === 'string' && m.length > 0 ? m : varsayilan;
}

const HATA_TOAST_MS = 5000;

type OdemeOdak = 'name' | 'number' | 'expiry' | 'cvc' | '';

/** reset() sonrası da göstermek için anlık kopya */
interface TamamlananRezervasyon {
  kiralamaId: number;
  mesaj: string;
  aracOzeti: string;
  imageUrl: string;
  baslangicIso: string;
  bitisIso: string;
  toplam: number;
}

function sonKullanmaFormatla(yazi: string): string {
  const d = rakamlariAl(yazi).slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { draft, reset } = useRentalDraft();
  const { auth } = useAuth();
  const [loading, setLoading] = useState(false);
  const toastRef = useRef<Toast>(null);
  const [tamamlandi, setTamamlandi] = useState<TamamlananRezervasyon | null>(null);
  const [katalog, setKatalog] = useState<KatalogYaniti | null>(null);

  const [asama, setAsama] = useState<'ozet' | 'odeme'>('ozet');
  /** Sadece rakamlar (Luhn / önizleme için) */
  const [kartHam, setKartHam] = useState('');
  const [kartAdi, setKartAdi] = useState('');
  const [sonKullanma, setSonKullanma] = useState('');
  const [cvc, setCvc] = useState('');
  const [odak, setOdak] = useState<OdemeOdak>('');
  const [kartNoGecerli, setKartNoGecerli] = useState(false);
  const [kartIssuer, setKartIssuer] = useState('unknown');

  useEffect(() => {
    if (!auth.token) return;
    let c = false;
    void api.get<KatalogYaniti>('/api/extras').then(({ data }) => {
      if (!c) setKatalog(data);
    });
    return () => {
      c = true;
    };
  }, [auth.token]);

  const sigortaBilgi = useMemo(() => {
    if (!katalog || !draft.arac) return null;
    const s = katalog.sigortaSecenekleri.find((x) => x.kod === draft.sigortaKodu);
    return s ?? null;
  }, [katalog, draft.sigortaKodu, draft.arac]);

  const secilenEkstralar = useMemo(() => {
    if (!katalog || !draft.arac) return [];
    return katalog.ekstralar.filter((e) => draft.ekstraIdleri.includes(e.id));
  }, [katalog, draft.ekstraIdleri, draft.arac]);

  const kartFormuSifirla = useCallback(() => {
    setKartHam('');
    setKartAdi('');
    setSonKullanma('');
    setCvc('');
    setOdak('');
    setKartNoGecerli(false);
    setKartIssuer('unknown');
  }, []);

  const odemeDialogKapat = useCallback(() => {
    if (loading) return;
    kartFormuSifirla();
    setAsama('ozet');
  }, [loading, kartFormuSifirla]);

  if (!auth.token) {
    navigate('/giris');
    return null;
  }

  if (tamamlandi) {
    const t = tamamlandi;
    const apiMesaj = (t.mesaj ?? '').trim();
    const apiMesajAyri =
      apiMesaj.length > 0 && !/^rezervasyon oluşturuldu\.?$/i.test(apiMesaj);

    return (
      <div className="checkout-success-page w-full mx-auto px-3 md:px-4 flex flex-column align-items-center justify-content-center">
        <Card className="checkout-success-card w-full border-round-2xl shadow-2 border-none overflow-hidden">
          <div className="checkout-success-hero text-center px-4 md:px-5 pt-5 pb-4">
            <div className="checkout-success-icon mx-auto mb-0" aria-hidden>
              <i className="pi pi-check" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold m-0 mt-4 mb-2 line-height-3 app-font-display">
              Rezervasyonunuz oluşturuldu
            </h1>
            {apiMesajAyri && (
              <p className="text-color-secondary m-0 mb-3 text-sm md:text-base line-height-3">{apiMesaj}</p>
            )}
            <div className="flex flex-wrap justify-content-center gap-2 mb-3">
              <Tag
                value={`Rezervasyon #${t.kiralamaId}`}
                severity="info"
                icon="pi pi-hashtag"
                className="checkout-success-tag px-3 py-2 font-semibold border-round-xl"
              />
            </div>
            <p className="text-sm text-green-700 m-0 line-height-3 px-1 mx-auto">
              Demo ödeme başarıyla simüle edildi; gerçek tahsilat yapılmamıştır.
            </p>
          </div>

          <div className="checkout-success-body px-4 md:px-5 pb-5 pt-0">
            <div className="checkout-success-vehicle border-round-xl overflow-hidden shadow-1 mb-4">
              <div className="checkout-success-vehicle-img-wrap">
                <img
                  src={t.imageUrl}
                  alt=""
                  className="checkout-success-vehicle-img"
                />
              </div>
              <div className="checkout-success-vehicle-caption text-center py-3 px-3">
                <p className="m-0 text-lg md:text-xl font-bold app-font-display">{t.aracOzeti}</p>
              </div>
            </div>

            <div className="checkout-success-summary flex flex-column gap-2 mb-4">
              <div className="checkout-success-row flex align-items-center gap-3">
                <span className="checkout-success-row-ico" aria-hidden>
                  <i className="pi pi-calendar" />
                </span>
                <div className="flex-1 min-w-0">
                  <span className="block text-xs text-color-secondary font-medium">Alış</span>
                  <span className="font-semibold">{formatIsoTarihMetni(t.baslangicIso)}</span>
                </div>
              </div>
              <div className="checkout-success-row flex align-items-center gap-3">
                <span className="checkout-success-row-ico" aria-hidden>
                  <i className="pi pi-calendar-times" />
                </span>
                <div className="flex-1 min-w-0">
                  <span className="block text-xs text-color-secondary font-medium">Teslim</span>
                  <span className="font-semibold">{formatIsoTarihMetni(t.bitisIso)}</span>
                </div>
              </div>
              <div className="checkout-success-row checkout-success-row--total flex align-items-center gap-3 mt-1">
                <span className="checkout-success-row-ico" aria-hidden>
                  <i className="pi pi-wallet" />
                </span>
                <div className="flex-1 flex justify-content-between align-items-center gap-2 flex-wrap">
                  <span className="text-sm text-color-secondary font-medium">Ödenen tutar</span>
                  <span className="text-xl font-bold" style={{ color: 'var(--app-brand-mid)' }}>
                    {t.toplam.toLocaleString('tr-TR', {
                      style: 'currency',
                      currency: 'TRY',
                    })}
                  </span>
                </div>
              </div>
            </div>

            <Divider className="my-3" />

            <div className="flex flex-column gap-2">
              <Message
                severity="info"
                className="w-full border-round-lg"
                text="Teslim alırken ehliyetinizi ve kimliğinizi yanınızda bulundurun. Aracı planlanan başlangıç tarihinde zamanında teslim almanız, diğer rezervasyonlarla çakışmayı önlemek için önemlidir."
              />
              <Message
                severity="warn"
                className="w-full border-round-lg"
                text="İade saatine uyun; gecikmede ek ücret veya ceza kuralları geçerli olabilir."
              />
            </div>

            <div className="flex flex-wrap justify-content-center gap-2 mt-4 pt-1">
              <Button
                label="Kiralama geçmişim"
                icon="pi pi-list"
                onClick={() => navigate('/panel')}
              />
              <Button
                label="Ana sayfa"
                icon="pi pi-home"
                severity="secondary"
                outlined
                onClick={() => navigate('/')}
              />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!draft.arac || !draft.baslangic || !draft.bitis || !draft.fiyat) {
    return (
      <Message
        severity="warn"
        text="Önce kiralama adımlarını tamamlayınız."
        className="w-full"
      />
    );
  }

  const rezervasyonOlustur = async () => {
    const ozet = `${draft.arac!.marka} ${draft.arac!.model}`;
    const img = aracKapakUrl(draft.arac!);
    const bas = toIsoDate(draft.baslangic!);
    const bit = toIsoDate(draft.bitis!);
    const tpl = draft.fiyat!.toplam;
    const kod = draft.indirimKodu.trim();

    const { data } = await api.post<{ mesaj: string; kiralamaId: number }>(
      '/api/rentals',
      {
        aracId: draft.arac!.id,
        baslangicTarihi: bas,
        bitisTarihi: bit,
        sigortaKodu: draft.sigortaKodu,
        ekstraIdleri: draft.ekstraIdleri,
        ...(kod ? { indirimKodu: kod } : {}),
      }
    );

    setTamamlandi({
      kiralamaId: data.kiralamaId,
      mesaj: data.mesaj,
      aracOzeti: ozet,
      imageUrl: img,
      baslangicIso: bas,
      bitisIso: bit,
      toplam: tpl,
    });
    reset();
  };

  const hataToast = (detay: string) => {
    toastRef.current?.show({
      severity: 'error',
      summary: 'Hata',
      detail: detay,
      life: HATA_TOAST_MS,
    });
  };

  const odemeDogrulaVeRezervasyon = async () => {
    const no = kartHam;
    if (!kartNoGecerli || no.length < 13) {
      hataToast('Kart numarası geçersiz veya eksik.');
      return;
    }
    if (!kartSahibiGecerli(kartAdi)) {
      hataToast('Kart üzerindeki ad en az 3 karakter olmalıdır.');
      return;
    }
    if (!sonKullanmaGecerli(sonKullanma)) {
      hataToast('Son kullanma tarihini AA/YY formatında ve gelecek bir tarih olarak girin.');
      return;
    }
    if (!cvvGecerli(cvc, kartIssuer)) {
      const amex =
        kartIssuer === 'amex' ||
        kartIssuer === 'american-express' ||
        kartIssuer.includes('amex');
      hataToast(amex ? 'Amex için CVV 4 hane olmalıdır.' : 'CVV 3 hane olmalıdır.');
      return;
    }

    setLoading(true);
    try {
      const { data: odeme } = await api.post<MockOdemeYaniti>('/api/payments/mock', {
        tutar: draft.fiyat!.toplam,
      });
      if (!odeme.basarili) {
        hataToast(odeme.mesaj || 'Demo ödeme onaylanamadı.');
        return;
      }
      await rezervasyonOlustur();
    } catch (e: unknown) {
      hataToast(apiHataMesaji(e, 'Ödeme veya rezervasyon tamamlanamadı.'));
    } finally {
      setLoading(false);
    }
  };

  const kartNoGosterim = kartHam.replace(/(\d{4})(?=\d)/g, '$1 ').trim();

  return (
    <div>
      <Toast ref={toastRef} position="top-center" />
      <div className="rental-hero-strip mb-4">
        <h1 className="m-0 mb-1 text-2xl md:text-3xl">
          {asama === 'ozet' ? 'Rezervasyon ön izleme' : 'Demo ödeme'}
        </h1>
        <p className="m-0">
          {asama === 'ozet'
            ? 'Seçimlerinizi kontrol edin; ardından demo kart ile ödeme adımına geçin.'
            : 'Gerçek para çekilmez. Kart bilgileri sunucuya kaydedilmez.'}
        </p>
      </div>
      <div className="grid">
        <div className="col-12 lg:col-6">
          <Card title="Araç" className="border-round-xl shadow-2 border-none h-full">
            <p>
              {draft.arac.marka} {draft.arac.model}
            </p>
            <img
              src={aracKapakUrl(draft.arac)}
              alt=""
              className="w-full border-round-lg shadow-1"
              style={{ maxHeight: 280, objectFit: 'cover' }}
            />
          </Card>
        </div>
        <div className="col-12 lg:col-6">
          <Card title="Tarihler ve seçimler" className="border-round-xl shadow-2 border-none">
            <p className="mt-0">
              <strong>Başlangıç:</strong> {formatIsoTarihMetni(toIsoDate(draft.baslangic))}
            </p>
            <p>
              <strong>Bitiş:</strong> {formatIsoTarihMetni(toIsoDate(draft.bitis))}
            </p>

            <div className="flex align-items-start gap-2 mb-2">
              <strong className="block mb-0 pt-1">Sigorta:</strong>
              <div className="flex-1">
                {sigortaBilgi ? (
                  <Tag value={sigortaBilgi.ad} severity="info" />
                ) : (
                  <span className="text-color-secondary">Yükleniyor…</span>
                )}
              </div>
            </div>

            <div className="flex align-items-start gap-2">
              <strong className="block mb-0 pt-1">Ekstralar:</strong>
              <div className="flex-1">
                {secilenEkstralar.length === 0 ? (
                  <span className="text-color-secondary">Seçilmedi</span>
                ) : (
                  <div className="flex flex-column gap-2">
                    {secilenEkstralar.map((ex) => (
                      <Tag key={ex.id} value={`${ex.ad} (+${ex.gunlukFiyat} ₺/gün)`} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>
          <Card className="mt-3 border-round-xl shadow-2 border-none" title="Tutarlar">
            <div className="line-height-3">
              <p className="mt-0">
                <span className="text-color-secondary">Gün sayısı:</span>{' '}
                <strong>{draft.fiyat.gunSayisi}</strong>
              </p>
              <p>
                <span className="text-color-secondary">Araç:</span>{' '}
                {draft.fiyat.aracTutari.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
              </p>
              <p>
                <span className="text-color-secondary">Sigorta:</span>{' '}
                {draft.fiyat.sigortaTutari.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
              </p>
              <p>
                <span className="text-color-secondary">Ekstralar:</span>{' '}
                {draft.fiyat.ekstraTutari.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
              </p>
              <p>
                <span className="text-color-secondary">Ara toplam:</span>{' '}
                {draft.fiyat.araToplam.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
              </p>
              {draft.fiyat.indirimTutari > 0 && (
                <p className="m-0 text-green-600">
                  <span className="text-color-secondary">İndirim:</span> −
                  {draft.fiyat.indirimTutari.toLocaleString('tr-TR', {
                    style: 'currency',
                    currency: 'TRY',
                  })}
                </p>
              )}
              <p
                className="font-bold text-xl mt-3 mb-0 pt-3"
                style={{ borderTop: '2px dashed var(--surface-300)', color: 'var(--app-brand-mid)' }}
              >
                Ödenecek:{' '}
                {draft.fiyat.toplam.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
              </p>
            </div>
            {asama === 'ozet' && (
              <div className="flex flex-wrap gap-2 mt-3">
                <Button
                  label="Ödemeye geç"
                  icon="pi pi-credit-card"
                  onClick={() => setAsama('odeme')}
                />
                <Button label="Geri" text type="button" onClick={() => navigate(-1)} />
              </div>
            )}
          </Card>
        </div>
      </div>

      <Dialog
        visible={asama === 'odeme'}
        onHide={odemeDialogKapat}
        header="Demo kredi kartı"
        className="checkout-odeme-dialog"
        style={{ width: 'min(96vw, 33rem)', maxWidth: '33rem' }}
        modal
        draggable={false}
        closable={!loading}
        dismissableMask={!loading}
        blockScroll
        footer={
          <div className="flex flex-wrap gap-2 justify-content-between w-full">
            <Button
              label="Özete dön"
              icon="pi pi-arrow-left"
              text
              type="button"
              disabled={loading}
              onClick={() => odemeDialogKapat()}
            />
            <Button
              label="Ödemeyi tamamla ve rezervasyonu oluştur"
              icon="pi pi-check"
              loading={loading}
              type="button"
              onClick={() => void odemeDogrulaVeRezervasyon()}
            />
          </div>
        }
      >
        <div className="checkout-mock-payment">
          <p className="m-0 mb-3 text-sm text-color-secondary line-height-3">
            Gerçek para çekilmez. Kart bilgileri sunucuya kaydedilmez.
          </p>
          <Message
            severity="info"
            className="w-full mb-3 border-round-lg"
            text="Bu bir simülasyondur. Kart numarası yalnızca tarayıcınızda kontrol edilir; API'ye gönderilmez."
          />

          <div className="flex justify-content-center mb-3 overflow-x-auto checkout-mock-payment__preview">
            <ReactCreditCards
              number={kartHam}
              name={kartAdi || 'AD SOYAD'}
              expiry={sonKullanma || '••/••'}
              cvc={cvc || '•••'}
              focused={odak}
              locale={{ valid: 'Son kullanma' }}
              callback={(meta, isValid) => {
                setKartNoGecerli(isValid);
                setKartIssuer(meta.issuer);
              }}
            />
          </div>

          <div className="grid">
            <div className="col-12 field">
              <label htmlFor="mock-card-no" className="block mb-2 font-medium">
                Kart numarası
              </label>
              <InputText
                id="mock-card-no"
                name="number"
                value={kartNoGosterim}
                onChange={(e) => {
                  const raw = rakamlariAl(e.target.value).slice(0, 19);
                  setKartHam(raw);
                }}
                onFocus={() => setOdak('number')}
                onBlur={() => setOdak('')}
                className="w-full"
                placeholder="0000 0000 0000 0000"
                inputMode="numeric"
                autoComplete="off"
              />
            </div>
            <div className="col-12 field">
              <label htmlFor="mock-card-name" className="block mb-2 font-medium">
                Kart üzerindeki ad
              </label>
              <InputText
                id="mock-card-name"
                name="name"
                value={kartAdi}
                onChange={(e) => setKartAdi(e.target.value.toUpperCase())}
                onFocus={() => setOdak('name')}
                onBlur={() => setOdak('')}
                className="w-full"
                placeholder="AD SOYAD"
                autoComplete="off"
              />
            </div>
            <div className="col-12 sm:col-6 field">
              <label htmlFor="mock-expiry" className="block mb-2 font-medium">
                Son kullanma (AA/YY)
              </label>
              <InputText
                id="mock-expiry"
                name="expiry"
                value={sonKullanma}
                onChange={(e) => setSonKullanma(sonKullanmaFormatla(e.target.value))}
                onFocus={() => setOdak('expiry')}
                onBlur={() => setOdak('')}
                className="w-full"
                placeholder="AA/YY"
                maxLength={5}
                autoComplete="off"
              />
            </div>
            <div className="col-12 sm:col-6 field">
              <label htmlFor="mock-cvc" className="block mb-2 font-medium">
                CVV
              </label>
              <InputText
                id="mock-cvc"
                name="cvc"
                value={cvc}
                onChange={(e) => setCvc(rakamlariAl(e.target.value).slice(0, 4))}
                onFocus={() => setOdak('cvc')}
                onBlur={() => setOdak('')}
                className="w-full"
                placeholder="•••"
                inputMode="numeric"
                autoComplete="off"
              />
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
