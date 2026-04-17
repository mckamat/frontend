import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { Paginator } from 'primereact/paginator';
import { Panel } from 'primereact/panel';
import { Divider } from 'primereact/divider';
import { ProgressSpinner } from 'primereact/progressspinner';
import { addLocale } from 'primereact/api';
import { api } from '../api/client';
import { aracKapakUrl, type AracDto } from '../api/types';
import { toIsoDate } from '../utils/date';

addLocale('tr', {
  firstDayOfWeek: 1,
  dayNames: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
  dayNamesShort: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
  dayNamesMin: ['Pa', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'],
  monthNames: [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
  ],
  monthNamesShort: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  today: 'Bugün',
  clear: 'Temizle',
});

const vitesSecenekleri = [
  { label: 'Tümü', value: null as string | null },
  { label: 'Manuel', value: 'Manuel' },
  { label: 'Otomatik', value: 'Otomatik' },
];

const yakitSecenekleri = [
  { label: 'Tümü', value: null as string | null },
  { label: 'Benzin', value: 'Benzin' },
  { label: 'Dizel', value: 'Dizel' },
  { label: 'Hibrit', value: 'Hibrit' },
  { label: 'Elektrik', value: 'Elektrik' },
];

const kasaSecenekleri = [
  { label: 'Tümü', value: null as string | null },
  { label: 'Hatchback', value: 'Hatchback' },
  { label: 'Sedan', value: 'Sedan' },
  { label: 'SUV', value: 'SUV' },
  { label: 'Station Wagon', value: 'Station Wagon' },
];

const segmentSecenekleri = [
  { label: 'Tümü', value: null as string | null },
  { label: 'Ekonomik', value: 'Ekonomik' },
  { label: 'Standart', value: 'Standart' },
  { label: 'Lüks', value: 'Lüks' },
];

type FiyatSiralama = 'varsayilan' | 'artan' | 'azalan';

const fiyatSiralamaSecenekleri: { label: string; value: FiyatSiralama }[] = [
  { label: 'Varsayılan (marka)', value: 'varsayilan' },
  { label: 'Günlük fiyat: artan', value: 'artan' },
  { label: 'Günlük fiyat: azalan', value: 'azalan' },
];

const sayfaBoyutu = 9;

function bugununTarihi() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

const panelBaslik = (
  <div className="flex align-items-center gap-2">
    <span className="home-filter-panel-title-ico">
      <i className="pi pi-sliders-h" aria-hidden />
    </span>
    <span>Filtreler ve kiralama tarihi</span>
  </div>
);

export default function HomePage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<AracDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [first, setFirst] = useState(0);
  const [minFiyat, setMinFiyat] = useState<number | null>(null);
  const [maxFiyat, setMaxFiyat] = useState<number | null>(null);
  const [vitesTuru, setVitesTuru] = useState<string | null>(null);
  const [yakitTuru, setYakitTuru] = useState<string | null>(null);
  const [kasaTipi, setKasaTipi] = useState<string | null>(null);
  const [segment, setSegment] = useState<string | null>(null);
  const [fiyatSiralama, setFiyatSiralama] = useState<FiyatSiralama>('varsayilan');
  const [kiralamaAraligi, setKiralamaAraligi] = useState<(Date | null)[] | null>(null);

  const params = useMemo(() => {
    const p: Record<string, string | number | undefined> = {
      minFiyat: minFiyat ?? undefined,
      maxFiyat: maxFiyat ?? undefined,
      vitesTuru: vitesTuru ?? undefined,
      yakitTuru: yakitTuru ?? undefined,
      kasaTipi: kasaTipi ?? undefined,
      segment: segment ?? undefined,
    };
    const bas = kiralamaAraligi?.[0];
    const bit = kiralamaAraligi?.[1];
    if (bas && bit) {
      p.baslangicTarihi = toIsoDate(bas);
      p.bitisTarihi = toIsoDate(bit);
    }
    return p;
  }, [minFiyat, maxFiyat, vitesTuru, yakitTuru, kasaTipi, segment, kiralamaAraligi]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get<AracDto[]>('/api/vehicles', { params });
        if (!cancel) {
          setRows(data);
          setFirst(0);
        }
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [params]);

  const sirali = useMemo(() => {
    if (fiyatSiralama === 'varsayilan') return rows;
    const kopya = [...rows];
    kopya.sort((a, b) =>
      fiyatSiralama === 'artan'
        ? a.gunlukFiyat - b.gunlukFiyat
        : b.gunlukFiyat - a.gunlukFiyat
    );
    return kopya;
  }, [rows, fiyatSiralama]);

  useEffect(() => {
    setFirst(0);
  }, [fiyatSiralama]);

  const sayfa = sirali.slice(first, first + sayfaBoyutu);

  const tarihFiltreAktif = Boolean(kiralamaAraligi?.[0] && kiralamaAraligi?.[1]);

  return (
    <div className="home-page">
      <section className="home-hero border-round-xl mb-4 home-hero--main" aria-label="Tanıtım">
        <div className="home-hero-inner p-4 md:p-5">
          <div className="grid align-items-center">
            <div className="col-12 lg:col-8">
              <p
                className="home-hero-kicker text-sm font-bold m-0 mb-2 uppercase"
                style={{ letterSpacing: '0.08em' }}
              >
                KAMAT Rent
              </p>
              <h1 className="text-3xl md:text-4xl font-bold m-0 mb-3 line-height-3 app-font-display home-hero-title">
                Yola çıkmak için doğru adres
              </h1>
              <p className="m-0 text-lg line-height-3 home-hero-lead" style={{ maxWidth: '40rem' }}>
                Geniş araç filosu, şeffaf günlük fiyatlar ve hızlı rezervasyon. Filtreleyin, karşılaştırın;
                dakikalar içinde seçiminizi yapın.
              </p>
              <ul className="home-hero-bullets list-none m-0 mt-3 pl-0">
                <li>
                  <i className="pi pi-check-circle" aria-hidden />
                  <span>Şeffaf fiyat ve anlık uygunluk kontrolü</span>
                </li>
                <li>
                  <i className="pi pi-check-circle" aria-hidden />
                  <span>Sigorta ve ekstralarla birlikte net toplam</span>
                </li>
                <li>
                  <i className="pi pi-check-circle" aria-hidden />
                  <span>Rezervasyonlarınızda tarih çakışması engellenir</span>
                </li>
              </ul>
            </div>
            <div className="col-12 lg:col-4 home-hero-side mt-4 lg:mt-0">
              <div className="home-hero-glass">
                <div className="home-hero-glass-ico" aria-hidden>
                  <i className="pi pi-car" />
                </div>
                <strong>Hızlı kiralama</strong>
                <span>Araç seçin, tarihleri belirleyin ve birkaç adımda onaylayın.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-fleet-section" aria-labelledby="filo-baslik">
        <div className="home-fleet-head flex flex-column md:flex-row md:align-items-end md:justify-content-between gap-3 mb-3">
          <div>
            <h2 id="filo-baslik" className="text-2xl font-bold m-0 mb-1 app-font-display">
              Araç filosu
            </h2>
            <p className="text-color-secondary m-0 line-height-3">
              Günlük fiyatlar TL; isteğe bağlı kiralama tarihine göre yalnızca müsait araçları gösterin.
            </p>
          </div>
          {!loading && (
            <span className="home-result-pill" aria-live="polite">
              <i className="pi pi-list mr-2" aria-hidden />
              {sirali.length} araç
            </span>
          )}
        </div>

        <Panel header={panelBaslik} className="home-filter-panel mb-4">
          <div className="grid">
            <div className="col-12">
              <label htmlFor="home-cal-range" className="home-field-label">
                Kiralama başlangıç — bitiş <span className="home-field-optional">(isteğe bağlı)</span>
              </label>
              <div className="flex flex-column sm:flex-row gap-2 align-items-stretch sm:align-items-end">
                <Calendar
                  inputId="home-cal-range"
                  value={kiralamaAraligi as Date[] | null}
                  onChange={(e) => setKiralamaAraligi(e.value as (Date | null)[] | null)}
                  selectionMode="range"
                  readOnlyInput
                  locale="tr"
                  dateFormat="dd/mm/yy"
                  showIcon
                  hideOnDateTimeSelect
                  minDate={bugununTarihi()}
                  className="w-full flex-1"
                  inputClassName="w-full"
                  placeholder="Tarih aralığı seçin"
                />
                <Button
                  type="button"
                  label="Tarihleri temizle"
                  icon="pi pi-times"
                  text
                  outlined
                  className="shrink-0"
                  disabled={!kiralamaAraligi?.[0] && !kiralamaAraligi?.[1]}
                  onClick={() => setKiralamaAraligi(null)}
                />
              </div>
              <p className="home-field-hint m-0 mt-2">
                Her iki tarih seçildiğinde liste, mevcut rezervasyonlarla çakışmayan araçlarla sınırlanır.
              </p>
            </div>
          </div>

          <Divider className="my-3" />

          <div className="grid">
            <div className="col-12 sm:col-6 lg:col-3">
              <label className="home-field-label">Min. günlük fiyat</label>
              <InputNumber
                value={minFiyat}
                onValueChange={(e) => setMinFiyat(e.value ?? null)}
                mode="currency"
                currency="TRY"
                locale="tr-TR"
                className="w-full"
              />
            </div>
            <div className="col-12 sm:col-6 lg:col-3">
              <label className="home-field-label">Max. günlük fiyat</label>
              <InputNumber
                value={maxFiyat}
                onValueChange={(e) => setMaxFiyat(e.value ?? null)}
                mode="currency"
                currency="TRY"
                locale="tr-TR"
                className="w-full"
              />
            </div>
            <div className="col-12 sm:col-6 lg:col-3">
              <label className="home-field-label">Vites</label>
              <Dropdown
                value={vitesTuru}
                options={vitesSecenekleri}
                onChange={(e) => setVitesTuru(e.value)}
                className="w-full"
                placeholder="Vites"
              />
            </div>
            <div className="col-12 sm:col-6 lg:col-3">
              <label className="home-field-label">Yakıt</label>
              <Dropdown
                value={yakitTuru}
                options={yakitSecenekleri}
                onChange={(e) => setYakitTuru(e.value)}
                className="w-full"
                placeholder="Yakıt"
              />
            </div>
            <div className="col-12 sm:col-6 lg:col-4">
              <label className="home-field-label">Kasa</label>
              <Dropdown
                value={kasaTipi}
                options={kasaSecenekleri}
                onChange={(e) => setKasaTipi(e.value)}
                className="w-full"
                placeholder="Kasa"
              />
            </div>
            <div className="col-12 sm:col-6 lg:col-4">
              <label className="home-field-label">Segment</label>
              <Dropdown
                value={segment}
                options={segmentSecenekleri}
                onChange={(e) => setSegment(e.value)}
                className="w-full"
                placeholder="Segment"
              />
            </div>
            <div className="col-12 lg:col-4">
              <label className="home-field-label">Sıralama</label>
              <Dropdown
                value={fiyatSiralama}
                options={fiyatSiralamaSecenekleri}
                onChange={(e) => setFiyatSiralama(e.value as FiyatSiralama)}
                className="w-full"
                optionLabel="label"
                optionValue="value"
              />
            </div>
          </div>
        </Panel>
      </section>

      {loading ? (
        <div className="flex justify-content-center py-6">
          <ProgressSpinner />
        </div>
      ) : sirali.length === 0 ? (
        <div className="home-empty border-round-xl p-4 md:p-5 text-center">
          <div className="home-empty-ico mb-3">
            <i className="pi pi-search" aria-hidden />
          </div>
          <h3 className="text-xl font-bold m-0 mb-2 app-font-display">Sonuç bulunamadı</h3>
          <p className="text-color-secondary m-0 mb-0 line-height-3" style={{ maxWidth: '28rem', margin: '0 auto' }}>
            {tarihFiltreAktif
              ? 'Seçilen tarih aralığında müsait araç yok veya filtrelere uygun kayıt bulunmuyor. Tarihleri veya fiyat aralığını değiştirmeyi deneyin.'
              : 'Filtrelere uygun araç bulunmuyor. Fiyat aralığını veya özellikleri güncelleyin.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid">
            {sayfa.map((row) => (
              <div key={row.id} className="col-12 md:col-4">
                <Card className="home-vehicle-card h-full border-round-xl overflow-hidden border-none">
                  <div className="m-0 p-0">
                    <div
                      className="home-vehicle-img-wrap overflow-hidden border-round-top-xl"
                      style={{ margin: '-1.25rem -1.25rem 0' }}
                    >
                      <img
                        src={aracKapakUrl(row)}
                        alt={`${row.marka} ${row.model}`}
                        className="home-vehicle-img"
                      />
                    </div>
                    <div className="mt-3">
                      <h3 className="text-xl m-0 mb-1 app-font-display">
                        {row.marka} {row.model}
                      </h3>
                      <p className="text-color-secondary text-sm m-0 mb-2">
                        {row.yil} · {row.vitesTuru} · {row.segment}
                      </p>
                      <p className="text-xl font-bold m-0 mb-3 home-vehicle-price">
                        {row.gunlukFiyat.toLocaleString('tr-TR', {
                          style: 'currency',
                          currency: 'TRY',
                        })}
                        <span className="text-sm font-normal text-color-secondary"> / gün</span>
                      </p>
                      <Button
                        label="İncele"
                        icon="pi pi-arrow-right"
                        iconPos="right"
                        className="w-full"
                        onClick={() => navigate(`/arac/${row.id}`)}
                      />
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
          <div className="flex justify-content-center mt-4">
            <Paginator
              first={first}
              rows={sayfaBoyutu}
              totalRecords={sirali.length}
              onPageChange={(e) => setFirst(e.first)}
            />
          </div>
        </>
      )}
    </div>
  );
}
