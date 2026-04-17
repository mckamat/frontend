import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Galleria } from 'primereact/galleria';
import { ProgressSpinner } from 'primereact/progressspinner';
import { api } from '../api/client';
import NotFoundPage from './NotFoundPage';
import type { AracDto } from '../api/types';
import { useAuth } from '../context/AuthContext';

interface GalleriaOge {
  itemImageSrc: string;
  thumbnailImageSrc: string;
  alt: string;
}

export default function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const [arac, setArac] = useState<AracDto | null>(null);
  const [loading, setLoading] = useState(true);

  const galleriaOge = useMemo((): GalleriaOge[] => {
    if (!arac?.imageUrls?.length) return [];
    const alt = `${arac.marka} ${arac.model}`;
    return arac.imageUrls.map((url) => ({
      itemImageSrc: url,
      thumbnailImageSrc: url,
      alt,
    }));
  }, [arac]);

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get<AracDto>(`/api/vehicles/${id}`);
        if (!c) setArac(data);
      } catch {
        if (!c) setArac(null);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [id]);

  const kirala = () => {
    if (!auth.token) {
      navigate('/giris', { state: { from: `/arac/${id}` } });
      return;
    }
    navigate(`/kiralama/${id}`);
  };

  if (loading) {
    return (
      <div className="flex justify-content-center p-6">
        <ProgressSpinner />
      </div>
    );
  }

  if (!arac) {
    return <NotFoundPage variant="vehicle" />;
  }

  const header =
    galleriaOge.length > 0 ? (
      <Galleria
        value={galleriaOge}
        numVisible={4}
        showThumbnails
        showItemNavigators
        showThumbnailNavigators={false}    // alttakiler gitsin
        circular
        style={{ maxWidth: '100%' }}
        item={(item: GalleriaOge) => (
          <img
            src={item.itemImageSrc}
            alt={item.alt}
            style={{
              width: '100%',
              maxHeight: 420,
              objectFit: 'cover',
              display: 'block',
              borderRadius: 6,
            }}
          />
        )}
        thumbnail={(item: GalleriaOge) => (
          <img
            src={item.thumbnailImageSrc}
            alt={item.alt}
            style={{ width: '100%', height: 72, objectFit: 'cover' }}
          />
        )}
      />
    ) : (
      <div
        className="flex align-items-center justify-content-center bg-gray-100 border-round"
        style={{ minHeight: 240 }}
      >
        <span className="text-color-secondary">Görsel yok</span>
      </div>
    );

  return (
    <div>
      <h1 className="text-3xl font-bold m-0 mb-1 app-font-display">
        {arac.marka} {arac.model}
      </h1>
      <p className="text-color-secondary mt-0 mb-4">Teknik özellikler ve görseller</p>
      <div className="grid">
      <div className="col-12 lg:col-7">
        <Card header={header} className="border-round-xl shadow-2 overflow-hidden border-none" />
      </div>
      <div className="col-12 lg:col-5">
        <Card title="Özet ve fiyat" className="border-round-xl shadow-2 h-full border-none">
          <div className="flex flex-column gap-2">
            <p>
              <strong>Yıl:</strong> {arac.yil}
            </p>
            <p>
              <strong>Günlük fiyat:</strong>{' '}
              {arac.gunlukFiyat.toLocaleString('tr-TR', {
                style: 'currency',
                currency: 'TRY',
              })}
            </p>
            <p>
              <strong>Vites:</strong> {arac.vitesTuru}
            </p>
            <p>
              <strong>Yakıt:</strong> {arac.yakitTuru}
            </p>
            <p>
              <strong>Kasa:</strong> {arac.kasaTipi}
            </p>
            <p>
              <strong>Segment:</strong> <Tag value={arac.segment} />
            </p>
            <p>
              <strong>Minimum ehliyet (yıl):</strong> {arac.minimumEhliyetYili}
            </p>
            <Button
              label="Hemen kirala"
              icon="pi pi-calendar"
              className="mt-3 w-full"
              onClick={kirala}
            />
          </div>
        </Card>
      </div>
      </div>
    </div>
  );
}
