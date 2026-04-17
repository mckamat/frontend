import { useState } from 'react';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { Divider } from 'primereact/divider';
import { api } from '../api/client';
import { axiosHataMetni } from '../utils/validationError';

export default function ContactPage() {
  const [adSoyad, setAdSoyad] = useState('');
  const [email, setEmail] = useState('');
  const [konu, setKonu] = useState('');
  const [mesaj, setMesaj] = useState('');
  const [ok, setOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const gonder = async () => {
    setOk(null);
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post<{ mesaj: string }>('/api/contact', {
        adSoyad,
        email,
        konu,
        mesaj,
      });
      setOk(data.mesaj);
      setMesaj('');
    } catch (e: unknown) {
      setErr(axiosHataMetni(e, 'Mesaj gönderilemedi.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">
      <section className="contact-page__hero border-round-xl p-4 md:p-5 mb-4">
        <p className="contact-page__eyebrow m-0 mb-2">Bize ulaşın</p>
        <h1 className="contact-page__title app-font-display m-0 mb-2">İletişim</h1>
        <p className="contact-page__lead m-0">
          Sorularınız, önerileriniz veya rezervasyonla ilgili destek talepleriniz için formu doldurun; ekibimiz
          en kısa sürede size dönüş yapar.
        </p>
      </section>

      <div className="contact-page__layout">
        <aside className="contact-page__aside">
          <Card className="contact-page__info-card border-round-xl shadow-2 border-none h-full">
            <div className="contact-page__info-head">
              <span className="contact-page__info-icon" aria-hidden>
                <i className="pi pi-map-marker" />
              </span>
              <div>
                <h2 className="contact-page__info-title m-0">Ofis &amp; iletişim</h2>
                <p className="contact-page__info-sub m-0">Ankara · Optimum AVM</p>
              </div>
            </div>

            <Divider className="my-3" />

            <ul className="contact-page__info-list list-none m-0 p-0">
              <li className="contact-page__info-row">
                <span className="contact-page__info-badge" aria-hidden>
                  <i className="pi pi-phone" />
                </span>
                <div>
                  <span className="contact-page__info-label">Telefon</span>
                  <a href="tel:+902125550000" className="contact-page__info-value contact-page__info-link">
                    +90 (212) 555 00 00
                  </a>
                </div>
              </li>
              <li className="contact-page__info-row">
                <span className="contact-page__info-badge" aria-hidden>
                  <i className="pi pi-envelope" />
                </span>
                <div>
                  <span className="contact-page__info-label">E-posta</span>
                  <a href="mailto:destek@kamatrent.local" className="contact-page__info-value contact-page__info-link">
                    destek@kamatrent.local
                  </a>
                </div>
              </li>
              <li className="contact-page__info-row contact-page__info-row--align-start">
                <span className="contact-page__info-badge" aria-hidden>
                  <i className="pi pi-building" />
                </span>
                <div>
                  <span className="contact-page__info-label">Adres</span>
                  <span className="contact-page__info-value">
                    Etiler Mah., Eryaman Ayaş Yolu No:93, 06790 Etimesgut / Ankara (Optimum AVM)
                  </span>
                </div>
              </li>
            </ul>

            <div className="contact-page__map-wrap">
              <p className="contact-page__map-label m-0 mb-2">
                <i className="pi pi-compass mr-2" aria-hidden />
                Konum
              </p>
              <div className="contact-page__map border-round-lg overflow-hidden">
                <iframe
                  title="Optimum AVM Ankara konumu"
                  src="https://maps.google.com/maps?q=39.965618,32.631443&z=15&output=embed"
                  width="100%"
                  height="240"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </Card>
        </aside>

        <div className="contact-page__form-wrap">
          <Card className="contact-page__form-card border-round-xl shadow-2 border-none h-full">
            <div className="contact-page__form-head">
              <span className="contact-page__form-icon" aria-hidden>
                <i className="pi pi-send" />
              </span>
              <div>
                <h2 className="contact-page__form-title m-0">Mesaj gönderin</h2>
                <p className="contact-page__form-sub m-0 text-color-secondary text-sm">
                  Tüm alanları doldurun; yanıt için e-postanızı doğru yazın.
                </p>
              </div>
            </div>

            <Divider className="my-3" />

            {ok && (
              <Message severity="success" text={ok} className="w-full mb-3 border-round-lg" />
            )}
            {err && <Message severity="error" text={err} className="w-full mb-3 border-round-lg" />}

            <div className="p-fluid contact-page__fields">
              <div className="field">
                <label htmlFor="contact-ad" className="block font-medium mb-2">
                  Ad soyad
                </label>
                <InputText
                  id="contact-ad"
                  value={adSoyad}
                  onChange={(e) => setAdSoyad(e.target.value)}
                  className="w-full"
                  placeholder="Adınız ve soyadınız"
                />
              </div>
              <div className="field">
                <label htmlFor="contact-email" className="block font-medium mb-2">
                  E-posta
                </label>
                <InputText
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full"
                  placeholder="ornek@mail.com"
                />
              </div>
              <div className="field">
                <label htmlFor="contact-konu" className="block font-medium mb-2">
                  Konu
                </label>
                <InputText
                  id="contact-konu"
                  value={konu}
                  onChange={(e) => setKonu(e.target.value)}
                  className="w-full"
                  placeholder="Kısa mesaj konusu"
                />
              </div>
              <div className="field">
                <label htmlFor="contact-mesaj" className="block font-medium mb-2">
                  Mesaj
                </label>
                <InputTextarea
                  id="contact-mesaj"
                  value={mesaj}
                  onChange={(e) => setMesaj(e.target.value)}
                  rows={5}
                  className="w-full"
                  placeholder="Mesajınızı buraya yazın…"
                  autoResize
                />
              </div>
            </div>

            <Button
              type="button"
              label="Gönder"
              icon="pi pi-send"
              iconPos="right"
              className="contact-page__submit w-full md:w-auto mt-2"
              loading={loading}
              onClick={gonder}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
