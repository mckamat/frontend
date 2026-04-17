import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { Checkbox } from 'primereact/checkbox';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import { InputText } from 'primereact/inputtext';
import { ekstraTooltip, sigortaTooltip } from '../utils/katalogTooltips';
import { api } from '../api/client';
import { aracKapakUrl, type AracDto, type FiyatHesapDto, type KatalogYaniti } from '../api/types';
import { useAuth } from '../context/AuthContext';
import { useRentalDraft } from '../context/RentalDraftContext';
import { toIsoDate } from '../utils/date';

const stepMeta = [
  { label: 'Araç', short: 'Araç', icon: 'pi pi-car' },
  { label: 'Tarihler', short: 'Tarih', icon: 'pi pi-calendar' },
  { label: 'Sigorta & ekstralar', short: 'Ekstra', icon: 'pi pi-shield' },
];

export default function RentalWizardPage() {
  const { aracId } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { draft, setDraft, reset } = useRentalDraft();

  const [active, setActive] = useState(0);
  const [arac, setArac] = useState<AracDto | null>(null);
  const [katalog, setKatalog] = useState<KatalogYaniti | null>(null);
  const [range, setRange] = useState<(Date | null)[] | null>(null);
  const [musait, setMusait] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [priceLoading, setPriceLoading] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const oncekiAracIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!aracId) return;
    if (oncekiAracIdRef.current !== undefined && oncekiAracIdRef.current !== aracId) {
      setDraft({ indirimKodu: '' });
    }
    oncekiAracIdRef.current = aracId;
  }, [aracId, setDraft]);

  useEffect(() => {
    if (!auth.token) {
      navigate('/giris');
      return;
    }
    let c = false;
    (async () => {
      setLoading(true);
      try {
        const [a, k] = await Promise.all([
          api.get<AracDto>(`/api/vehicles/${aracId}`),
          api.get<KatalogYaniti>('/api/extras'),
        ]);
        if (c) return;
        setArac(a.data);
        setKatalog(k.data);
        setDraft({ arac: a.data, sigortaKodu: 'Yok', ekstraIdleri: [] });
      } catch {
        setHata('Araç veya katalog yüklenemedi.');
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [aracId, auth.token, navigate, setDraft]);

  const tarihleriKaydet = async () => {
    setHata(null);
    if (!range?.[0] || !range?.[1] || !arac) {
      setHata('Lütfen başlangıç ve bitiş tarihlerini seçiniz.');
      return;
    }
    const bas = range[0];
    const bit = range[1];
    setDraft({ baslangic: bas, bitis: bit });
    try {
      const { data } = await api.get<{ musait: boolean }>(
        '/api/rentals/availability',
        {
          params: {
            aracId: arac.id,
            baslangicTarihi: toIsoDate(bas),
            bitisTarihi: toIsoDate(bit),
          },
        }
      );
      setMusait(data.musait);
      if (!data.musait) {
        setHata('Seçilen tarihlerde araç müsait değil.');
        return;
      }
      setActive(2);
    } catch {
      setHata('Müsaitlik sorgusu başarısız.');
    }
  };

  const fiyatGuncelle = async () => {
    if (!arac || !draft.baslangic || !draft.bitis) return;
    setPriceLoading(true);
    setHata(null);
    try {
      const kod = draft.indirimKodu.trim();
      const { data } = await api.post<FiyatHesapDto>(
        '/api/rentals/price-estimate-eligibility',
        {
          aracId: arac.id,
          baslangicTarihi: toIsoDate(draft.baslangic),
          bitisTarihi: toIsoDate(draft.bitis),
          sigortaKodu: draft.sigortaKodu,
          ekstraIdleri: draft.ekstraIdleri,
          ...(kod ? { indirimKodu: kod } : {}),
        }
      );
      setDraft({ fiyat: data });
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { mesaj?: string } } })?.response?.data
          ?.mesaj ?? 'Fiyat hesaplanamadı.';
      setHata(msg);
    } finally {
      setPriceLoading(false);
    }
  };

  useEffect(() => {
    if (active !== 2 || !arac || !draft.baslangic || !draft.bitis) return;
    const t = window.setTimeout(() => {
      void fiyatGuncelle();
    }, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- anlık fiyat: seçimler
  }, [active, draft.sigortaKodu, draft.ekstraIdleri.join(','), draft.indirimKodu, arac?.id]);

  const ekstraToggle = (id: number, checked: boolean) => {
    const set = new Set(draft.ekstraIdleri);
    if (checked) set.add(id);
    else set.delete(id);
    setDraft({ ekstraIdleri: [...set] });
  };

  const onizleme = () => {
    navigate('/onizleme');
  };

  if (loading || !arac || !katalog) {
    return (
      <div className="flex flex-column align-items-center justify-content-center p-6 gap-3" style={{ minHeight: 320 }}>
        <ProgressSpinner style={{ width: 48, height: 48 }} />
        <span className="text-color-secondary">Kiralama hazırlanıyor…</span>
      </div>
    );
  }

  return (
    <div className="rental-wizard-page">
      <div className="rental-hero-strip">
        <h1 className="app-font-display">Rezervasyon sihirbazı</h1>
        <p>
          {arac.marka} {arac.model} için birkaç adımda tarih, sigorta ve ekstralarınızı seçin; anlık toplamı
          görün ve ön izlemeye geçin.
        </p>
      </div>

      <div className="rental-step-track" role="navigation" aria-label="Kiralama adımları">
        {stepMeta.map((s, i) => (
          <div
            key={s.label}
            className={`rental-step-pill ${i === active ? 'active' : ''} ${i < active ? 'done' : ''}`}
          >
            <span className="step-ico">
              <i className={s.icon} aria-hidden />
            </span>
            <span className="hidden sm:inline">{s.label}</span>
            <span className="sm:hidden">{s.short}</span>
          </div>
        ))}
      </div>

      {hata && <Message severity="error" text={hata} className="w-full mb-3 border-round-lg" />}

      {active === 0 && (
        <div className="rental-panel">
          <div className="rental-panel-hd">
            <i className="pi pi-check-circle" />
            Araç seçiminiz
          </div>
          <div className="rental-panel-bd">
            <div className="grid">
              <div className="col-12 lg:col-6">
                <div className="rental-visual-frame">
                  <img src={aracKapakUrl(arac)} alt={`${arac.marka} ${arac.model}`} />
                </div>
              </div>
              <div className="col-12 lg:col-6">
                <h2 className="mt-0 mb-2 text-2xl app-font-display">
                  {arac.marka} {arac.model}
                </h2>
                <div className="flex flex-wrap mb-3">
                  <span className="rental-spec-chip">
                    <i className="pi pi-calendar text-sm" /> {arac.yil}
                  </span>
                  <span className="rental-spec-chip">
                    <i className="pi pi-cog text-sm" /> {arac.vitesTuru}
                  </span>
                  <span className="rental-spec-chip">
                    <i className="pi pi-tag text-sm" /> {arac.segment}
                  </span>
                </div>
                <div className="rental-price-badge mb-4">
                  {arac.gunlukFiyat.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                  <small>/ gün</small>
                </div>
                <p className="text-color-secondary line-height-3 m-0 mb-3">
                  Aracı onayladığınızda tarih ve ek seçeneklere geçeceksiniz. İstediğiniz zaman üst menüden filoya
                  dönebilirsiniz.
                </p>
                <Button
                  label="Tarih seçimine geç"
                  icon="pi pi-arrow-right"
                  iconPos="right"
                  onClick={() => setActive(1)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {active === 1 && (
        <div className="rental-panel">
          <div className="rental-panel-hd">
            <i className="pi pi-calendar" />
            Alış ve teslim tarihleri
          </div>
          <div className="rental-panel-bd">
            <p className="text-color-secondary mt-0 line-height-3">
              Müsaitlik, mevcut rezervasyonlarla çakışma kontrolü ile hesaplanır. Aralığı tek takvimde seçin.
            </p>
            <div className="rental-calendar-wrap my-3">
              <label className="block mb-2 font-semibold">Başlangıç — bitiş</label>
              <Calendar
                value={range as Date[] | null}
                onChange={(e) => setRange(e.value as Date[] | null)}
                selectionMode="range"
                readOnlyInput
                locale="tr"
                dateFormat="dd/mm/yy"
                showIcon
                hideOnDateTimeSelect
                className="w-full"
                inputClassName="w-full"
              />
            </div>
            <div className="rental-actions-bar">
              <Button label="Geri" icon="pi pi-arrow-left" text onClick={() => setActive(0)} />
              <Button
                label="Müsaitliği kontrol et ve devam et"
                icon="pi pi-check"
                iconPos="right"
                onClick={tarihleriKaydet}
              />
            </div>
            {musait === true && (
              <Message
                severity="success"
                text="Seçilen aralıkta araç müsait görünüyor — bir sonraki adıma geçebilirsiniz."
                className="mt-3 w-full border-round-lg"
              />
            )}
          </div>
        </div>
      )}

      {active === 2 && (
        <div className="rental-panel">
          <div className="rental-panel-hd">
            <i className="pi pi-shield" />
            Sigorta ve ekstralar
          </div>
          <div className="rental-panel-bd">
            <div className="grid">
              <div className="col-12 md:col-6">
                <div className="flex align-items-center gap-2 mb-2">
                  <label className="block m-0 font-semibold">Sigorta paketi</label>
                  <Button
                    type="button"
                    icon="pi pi-info-circle"
                    text
                    rounded
                    className="p-0 w-2rem h-2rem"
                    aria-label="Sigorta paketleri hakkında bilgi"
                    tooltip={sigortaTooltip(draft.sigortaKodu)}
                    tooltipOptions={{ position: 'top' }}
                  />
                </div>
                <Dropdown
                  value={draft.sigortaKodu}
                  options={katalog.sigortaSecenekleri.map((s) => ({
                    label: `${s.ad} (+${s.gunlukFiyat} ₺/gün)`,
                    value: s.kod,
                  }))}
                  onChange={(e) => setDraft({ sigortaKodu: e.value })}
                  className="w-full"
                />
              </div>
              <div className="col-12 md:col-6">
                <label className="block mb-2 font-semibold">Ekstralar</label>
                <div className="flex flex-column gap-3 surface-50 p-3 border-round-lg">
                  {katalog.ekstralar.map((ex) => (
                    <div key={ex.id} className="flex align-items-center gap-2 flex-wrap">
                      <Checkbox
                        inputId={`e${ex.id}`}
                        checked={draft.ekstraIdleri.includes(ex.id)}
                        onChange={(e) => ekstraToggle(ex.id, Boolean(e.checked))}
                      />
                      <label htmlFor={`e${ex.id}`} className="m-0 cursor-pointer flex-1">
                        <span className="font-medium">{ex.ad}</span>
                        <span className="text-color-secondary text-sm ml-2">+{ex.gunlukFiyat} ₺/gün</span>
                      </label>
                      <Button
                        type="button"
                        icon="pi pi-info-circle"
                        text
                        rounded
                        className="p-0 w-2rem h-2rem shrink-0"
                        aria-label={`${ex.ad} hakkında bilgi`}
                        tooltip={ekstraTooltip(ex.kod, ex.ad)}
                        tooltipOptions={{ position: 'left' }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3">
              <label htmlFor="indirimKodu" className="block font-medium mb-2">
                İndirim kodu <span className="text-color-secondary font-normal">(isteğe bağlı)</span>
              </label>
              <InputText
                id="indirimKodu"
                value={draft.indirimKodu}
                onChange={(e) => setDraft({ indirimKodu: e.target.value })}
                className="w-full"
                placeholder="Örn. YAZ2026"
                autoComplete="off"
              />
            </div>

            {priceLoading && (
              <div className="flex align-items-center gap-2 my-3">
                <ProgressSpinner style={{ width: 36, height: 36 }} />
                <span className="text-color-secondary text-sm">Toplam güncelleniyor…</span>
              </div>
            )}

            {draft.fiyat && (
              <div className="rental-summary-card">
                <div className="flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                  <span className="font-bold text-lg m-0">Anlık toplam</span>
                  <Tag value={`${draft.fiyat.gunSayisi} gün`} severity="info" />
                </div>
                <Divider className="my-2" />
                <div className="grid text-sm line-height-3">
                  <div className="col-6 text-color-secondary">Araç</div>
                  <div className="col-6 text-right font-medium">
                    {draft.fiyat.aracTutari.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                  </div>
                  <div className="col-6 text-color-secondary">Sigorta</div>
                  <div className="col-6 text-right font-medium">
                    {draft.fiyat.sigortaTutari.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                  </div>
                  <div className="col-6 text-color-secondary">Ekstralar</div>
                  <div className="col-6 text-right font-medium">
                    {draft.fiyat.ekstraTutari.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                  </div>
                  <div className="col-6 text-color-secondary">Ara toplam</div>
                  <div className="col-6 text-right font-medium">
                    {draft.fiyat.araToplam.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                  </div>
                  {draft.fiyat.indirimTutari > 0 && (
                    <>
                      <div className="col-6 text-color-secondary">İndirim</div>
                      <div className="col-6 text-right font-medium text-green-600">
                        −
                        {draft.fiyat.indirimTutari.toLocaleString('tr-TR', {
                          style: 'currency',
                          currency: 'TRY',
                        })}
                      </div>
                    </>
                  )}
                </div>
                <div className="total-line m-0">
                  {draft.fiyat.toplam.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}
                </div>
              </div>
            )}

            <div className="rental-actions-bar">
              <Button label="Geri" icon="pi pi-arrow-left" text onClick={() => setActive(1)} />
              <Button
                label="Ön izlemeye git"
                icon="pi pi-arrow-right"
                iconPos="right"
                onClick={onizleme}
                disabled={!draft.fiyat}
              />
              <Button label="Yeniden hesapla" text type="button" onClick={() => void fiyatGuncelle()} />
            </div>
          </div>
        </div>
      )}

      <div className="text-center mt-4">
        <Button
          label="Sihirbazı sıfırla ve ana sayfaya dön"
          icon="pi pi-home"
          text
          type="button"
          onClick={() => {
            reset();
            navigate('/');
          }}
        />
      </div>
    </div>
  );
}
