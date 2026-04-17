import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart } from 'primereact/chart';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Message } from 'primereact/message';
import { ProgressSpinner } from 'primereact/progressspinner';
import { api } from '../api/client';
import type { KiralamaGunlukIstatistikYaniti, MusteriKiralamaOzetDto } from '../api/types';
import { axiosHataMetni } from '../utils/validationError';

const donemSecenekleri = [
  { label: 'Son 7 gün', value: 7 },
  { label: 'Son 14 gün', value: 14 },
  { label: 'Son 30 gün', value: 30 },
  { label: 'Son 90 gün', value: 90 },
];

const pastaRenkleri = [
  '#2563eb',
  '#0ea5e9',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#14b8a6',
  '#64748b',
  '#78716c',
];

const CHART_H = 280;

function tarihEksenEtiketi(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
  });
}

function tarihAralikEtiketi(bas: string, bit: string): string {
  const a = new Date(`${bas}T12:00:00`).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
  });
  const b = new Date(`${bit}T12:00:00`).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
  });
  return `${a} – ${b}`;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [gunSayisi, setGunSayisi] = useState(30);
  const [veri, setVeri] = useState<KiralamaGunlukIstatistikYaniti | null>(null);
  const [musteriDagilim, setMusteriDagilim] = useState<MusteriKiralamaOzetDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      setHata(null);
      try {
        const [gunluk, musteri] = await Promise.all([
          api.get<KiralamaGunlukIstatistikYaniti>('/api/admin/stats/rentals-daily', {
            params: { gunSayisi },
          }),
          api.get<MusteriKiralamaOzetDto[]>('/api/admin/stats/rentals-by-customer', {
            params: { gunSayisi, top: 8 },
          }),
        ]);
        if (!cancel) {
          setVeri(gunluk.data);
          setMusteriDagilim(musteri.data ?? []);
        }
      } catch (e) {
        if (!cancel) setHata(axiosHataMetni(e, 'İstatistikler yüklenemedi.'));
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [gunSayisi]);

  const chartData = useMemo(() => {
    if (!veri?.gunler?.length) return null;
    const labels = veri.gunler.map((g) =>
      new Date(g.tarih + 'T12:00:00').toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'short',
      })
    );
    return {
      labels,
      datasets: [
        {
          label: 'Onaylı kiralama (adet)',
          data: veri.gunler.map((g) => g.adet),
          fill: true,
          tension: 0.35,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.14)',
          pointRadius: 3,
          pointHoverRadius: 5,
        },
      ],
    };
  }, [veri]);

  const pieData = useMemo(() => {
    if (!musteriDagilim.length) return null;
    const labels = musteriDagilim.map((m) => m.etiket);
    const data = musteriDagilim.map((m) => m.adet);
    const bg = labels.map((_, i) => pastaRenkleri[i % pastaRenkleri.length]);
    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: bg,
          borderWidth: 2,
          borderColor: 'rgba(255, 255, 255, 0.95)',
          hoverBorderColor: '#fff',
        },
      ],
    };
  }, [musteriDagilim]);

  /** Aynı günlük seriden: dönem içinde birikimli onaylı kiralama sayısı. */
  const kumulatifChartData = useMemo(() => {
    if (!veri?.gunler?.length) return null;
    let acc = 0;
    const data = veri.gunler.map((g) => {
      acc += g.adet;
      return acc;
    });
    const labels = veri.gunler.map((g) => tarihEksenEtiketi(g.tarih));
    return {
      labels,
      datasets: [
        {
          label: 'Kümülatif kiralama',
          data,
          fill: true,
          tension: 0.25,
          borderColor: '#0d9488',
          backgroundColor: 'rgba(13, 148, 136, 0.12)',
          pointRadius: 0,
          pointHoverRadius: 4,
        },
      ],
    };
  }, [veri]);

  /** Günlük veriyi 7 günlük bloklara böler (son blok kısa olabilir). */
  const haftalikBarData = useMemo(() => {
    if (!veri?.gunler?.length) return null;
    const gunler = veri.gunler;
    const labels: string[] = [];
    const adetler: number[] = [];
    for (let i = 0; i < gunler.length; ) {
      let sum = 0;
      const bas = gunler[i].tarih;
      let n = 0;
      while (n < 7 && i + n < gunler.length) {
        sum += gunler[i + n].adet;
        n++;
      }
      const bit = gunler[i + n - 1].tarih;
      labels.push(tarihAralikEtiketi(bas, bit));
      adetler.push(sum);
      i += n;
    }
    return {
      labels,
      datasets: [
        {
          label: 'Onaylı kiralama (adet)',
          data: adetler,
          borderRadius: 8,
          borderSkipped: false,
          backgroundColor: 'rgba(245, 158, 11, 0.85)',
          hoverBackgroundColor: 'rgba(217, 119, 6, 0.95)',
        },
      ],
    };
  }, [veri]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index' as const, intersect: false },
      plugins: {
        legend: { display: true, position: 'top' as const },
      },
      scales: {
        x: {
          ticks: { maxRotation: 45 },
          grid: { display: false },
        },
        y: {
          beginAtZero: true,
          ticks: { precision: 0 },
        },
      },
    }),
    []
  );

  const pieOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '54%',
      plugins: {
        legend: {
          position: 'bottom' as const,
          labels: {
            boxWidth: 10,
            padding: 8,
            usePointStyle: true,
            font: { size: 10 },
          },
        },
        tooltip: {
          callbacks: {
            label: (ctx: { label?: string; parsed?: number }) => {
              const v = ctx.parsed ?? 0;
              const sum = musteriDagilim.reduce((a, m) => a + m.adet, 0);
              const pct = sum > 0 ? ((v / sum) * 100).toFixed(1) : '0';
              return `${ctx.label ?? ''}: ${v} (${pct}%)`;
            },
          },
        },
      },
    }),
    [musteriDagilim]
  );

  const barOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          ticks: { maxRotation: 35, minRotation: 0, font: { size: 10 } },
          grid: { display: false },
        },
        y: {
          beginAtZero: true,
          ticks: { precision: 0 },
        },
      },
    }),
    []
  );

  const degisim = veri?.oncekiDonemeGoreDegisimYuzdesi;
  const degisimMetni =
    degisim == null
      ? 'Önceki dönemde kiralama yok; karşılaştırma yapılamadı.'
      : `${degisim >= 0 ? '↑' : '↓'} ${Math.abs(degisim).toFixed(1)}% (önceki ${gunSayisi} güne göre)`;

  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard__hero border-round-xl mb-4" aria-label="Yönetim özeti">
        <div className="admin-dashboard__hero-inner p-4 md:p-5">
          <div className="grid align-items-center">
            <div className="col-12 md:col-8">
              <p className="admin-dashboard__eyebrow m-0 mb-2">Yönetim</p>
              <h1 className="text-3xl md:text-4xl font-bold m-0 mb-2 line-height-3">Özet panel</h1>
              <p className="m-0 text-lg opacity-95 line-height-3" style={{ maxWidth: '38rem' }}>
                Kiralama trendi ve müşteri dağılımını tek ekranda görün. Araçlar, kiralamalar, ekstralar ve
                iletişim formu mesajları için üst menüyü kullanın.
              </p>
            </div>
            <div className="col-12 md:col-4 flex flex-wrap gap-2 justify-content-end mt-3 md:mt-0">
              <Button
                label="Araçlar"
                icon="pi pi-car"
                outlined
                onClick={() => navigate('/admin/araclar')}
              />
              <Button
                label="Kiralamalar"
                icon="pi pi-list"
                outlined
                onClick={() => navigate('/admin/kiralamalar')}
              />
              <Button
                label="Ekstralar"
                icon="pi pi-box"
                outlined
                onClick={() => navigate('/admin/ekstralar')}
              />
              <Button
                label="İletişim"
                icon="pi pi-inbox"
                outlined
                onClick={() => navigate('/admin/iletisim-mesajlari')}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-column md:flex-row md:align-items-end justify-content-between gap-3 mb-3">
        <div>
          <h2 className="text-2xl font-bold m-0 mb-1 app-font-display">İstatistikler</h2>
          <p className="text-color-secondary m-0">
            İptal edilen kiralamalar grafik ve toplamlara dahil edilmez. Dönem seçimi aşağıdaki dört grafiği birlikte
            günceller.
          </p>
        </div>
        <div className="flex align-items-center gap-2">
          <label htmlFor="donem" className="text-sm font-semibold whitespace-nowrap">
            Dönem
          </label>
          <Dropdown
            inputId="donem"
            value={gunSayisi}
            options={donemSecenekleri}
            onChange={(e) => setGunSayisi(e.value as number)}
            className="min-w-12rem"
          />
        </div>
      </div>

      {hata && <Message severity="error" text={hata} className="w-full mb-3" />}

      {loading ? (
        <div className="flex justify-content-center p-6">
          <ProgressSpinner />
        </div>
      ) : (
        <>
          <div className="grid mb-4">
            <div className="col-12 md:col-4">
              <Card className="admin-dashboard__stat h-full border-round-xl shadow-2">
                <div className="flex align-items-start gap-3">
                  <span className="admin-dashboard__stat-icon" aria-hidden>
                    <i className="pi pi-check-circle" />
                  </span>
                  <div>
                    <p className="text-sm text-color-secondary m-0 mb-1 font-semibold">Bu dönem</p>
                    <p className="text-3xl font-bold m-0" style={{ color: 'var(--app-brand-mid)' }}>
                      {veri?.toplamBuDonem ?? 0}
                    </p>
                    <p className="text-color-secondary text-sm m-0 mt-1">onaylı kiralama</p>
                  </div>
                </div>
              </Card>
            </div>
            <div className="col-12 md:col-4">
              <Card className="admin-dashboard__stat h-full border-round-xl shadow-2">
                <div className="flex align-items-start gap-3">
                  <span className="admin-dashboard__stat-icon admin-dashboard__stat-icon--muted" aria-hidden>
                    <i className="pi pi-history" />
                  </span>
                  <div>
                    <p className="text-sm text-color-secondary m-0 mb-1 font-semibold">Önceki dönem</p>
                    <p className="text-3xl font-bold m-0">{veri?.toplamOncekiDonem ?? 0}</p>
                    <p className="text-color-secondary text-sm m-0 mt-1">aynı gün sayısı</p>
                  </div>
                </div>
              </Card>
            </div>
            <div className="col-12 md:col-4">
              <Card className="admin-dashboard__stat h-full border-round-xl shadow-2">
                <div className="flex align-items-start gap-3">
                  <span className="admin-dashboard__stat-icon admin-dashboard__stat-icon--trend" aria-hidden>
                    <i className="pi pi-chart-line" />
                  </span>
                  <div>
                    <p className="text-sm text-color-secondary m-0 mb-1 font-semibold">Değişim</p>
                    <p
                      className="text-lg font-bold m-0 line-height-3"
                      style={{
                        color: degisim == null ? undefined : degisim >= 0 ? '#16a34a' : '#dc2626',
                      }}
                    >
                      {degisimMetni}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <div className="grid admin-dashboard__charts-2x2">
            <div className="col-12 md:col-6">
              <Card
                title="Günlük kiralama trendi"
                subTitle="Her gün oluşturulan onaylı kiralama adedi"
                className="admin-dashboard__chart-card h-full border-round-xl shadow-2"
              >
                {chartData ? (
                  <div className="admin-dashboard__chart-viewport" style={{ height: CHART_H }}>
                    <Chart type="line" data={chartData} options={chartOptions} />
                  </div>
                ) : (
                  <p className="text-color-secondary m-0">Gösterilecek veri yok.</p>
                )}
              </Card>
            </div>
            <div className="col-12 md:col-6">
              <Card
                title="Müşteri dağılımı"
                subTitle="En çok kiralayanlar (üst 8 + diğerleri)"
                className="admin-dashboard__chart-card h-full border-round-xl shadow-2"
              >
                {pieData ? (
                  <div className="admin-dashboard__chart-viewport" style={{ height: CHART_H }}>
                    <Chart type="doughnut" data={pieData} options={pieOptions} />
                  </div>
                ) : (
                  <p className="text-color-secondary m-0">Bu dönemde müşteri bazlı kiralama yok.</p>
                )}
              </Card>
            </div>
            <div className="col-12 md:col-6">
              <Card
                title="Kümülatif kiralama"
                subTitle="Dönem başından itibaren birikimli onaylı kiralama"
                className="admin-dashboard__chart-card h-full border-round-xl shadow-2"
              >
                {kumulatifChartData ? (
                  <div className="admin-dashboard__chart-viewport" style={{ height: CHART_H }}>
                    <Chart type="line" data={kumulatifChartData} options={chartOptions} />
                  </div>
                ) : (
                  <p className="text-color-secondary m-0">Gösterilecek veri yok.</p>
                )}
              </Card>
            </div>
            <div className="col-12 md:col-6">
              <Card
                title="Haftalık özet"
                subTitle="Üst üste 7 günlük bloklar; son blok daha kısa olabilir"
                className="admin-dashboard__chart-card h-full border-round-xl shadow-2"
              >
                {haftalikBarData ? (
                  <div className="admin-dashboard__chart-viewport" style={{ height: CHART_H }}>
                    <Chart type="bar" data={haftalikBarData} options={barOptions} />
                  </div>
                ) : (
                  <p className="text-color-secondary m-0">Gösterilecek veri yok.</p>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
