import { useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Message } from 'primereact/message';
import { Dialog } from 'primereact/dialog';
import { api } from '../api/client';
import type { GirisYaniti } from '../api/types';
import { useAuth } from '../context/AuthContext';
import { axiosHataMetni } from '../utils/validationError';
import {
  LEGAL_METIN_MAP,
  type LegalMetinAnahtari,
} from '../constants/legalTexts';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const [adSoyad, setAdSoyad] = useState('');
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [ehliyetYili, setEhliyetYili] = useState<number>(2018);
  const [hukukiOnay, setHukukiOnay] = useState(false);
  const [sistemOnay, setSistemOnay] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [acikMetin, setAcikMetin] = useState<LegalMetinAnahtari | null>(null);

  const metinAc =
    (anahtar: LegalMetinAnahtari) =>
    (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setAcikMetin(anahtar);
    };

  const kayit = async () => {
    setErr(null);
    if (!hukukiOnay || !sistemOnay) {
      setErr('Kayıt için KVKK / aydınlatma metinleri ile kiralama süreci özetini onaylamanız gerekir.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post<GirisYaniti>('/api/auth/register', {
        adSoyad,
        email,
        sifre,
        ehliyetYili,
      });
      setAuth(data);
      navigate('/');
    } catch (e: unknown) {
      setErr(axiosHataMetni(e, 'Kayıt başarısız.'));
    } finally {
      setLoading(false);
    }
  };

  const acikIcerik = acikMetin ? LEGAL_METIN_MAP[acikMetin] : null;

  return (
    <div className="auth-page auth-page--register">
      <section className="auth-page__hero border-round-xl p-4 md:p-5 mb-4">
        <p className="auth-page__eyebrow m-0 mb-2">Hesap</p>
        <h1 className="auth-page__title app-font-display m-0 mb-2">Kayıt ol</h1>
        <p className="auth-page__lead m-0">
          Birkaç bilgiyle üyeliğinizi oluşturun. Kiralama öncesi metinleri okuyup onaylamanız gerekir.
        </p>
      </section>

      <Card className="auth-page__card border-round-xl shadow-2 border-none">
        {err && (
          <Message severity="error" text={err} className="w-full mb-3 border-round-lg" />
        )}
        <div className="field mb-3">
          <label htmlFor="reg-ad" className="block mb-2 font-medium">
            Ad soyad
          </label>
          <InputText
            id="reg-ad"
            value={adSoyad}
            onChange={(e) => setAdSoyad(e.target.value)}
            className="w-full"
            autoComplete="name"
          />
        </div>
        <div className="field mb-3">
          <label htmlFor="reg-email" className="block mb-2 font-medium">
            E-posta
          </label>
          <InputText
            id="reg-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full"
            autoComplete="email"
          />
        </div>
        <div className="field mb-3">
          <label htmlFor="reg-sifre" className="block mb-2 font-medium">
            Şifre
          </label>
          <Password
            id="reg-sifre"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            className="w-full"
            inputClassName="w-full"
            toggleMask
            autoComplete="new-password"
            promptLabel="Güçlü bir şifre seçin."
            weakLabel="Çok basit"
            mediumLabel="Orta"
            strongLabel="Güçlü"
          />
        </div>
        <div className="field mb-4">
          <label htmlFor="reg-ehliyet" className="block mb-2 font-medium">
            Ehliyet yılı (takvim yılı)
          </label>
          <InputNumber
            inputId="reg-ehliyet"
            value={ehliyetYili}
            onValueChange={(e) => setEhliyetYili(Number(e.value ?? 2018))}
            className="w-full"
            useGrouping={false}
          />
        </div>

        <div className="field mb-3 flex align-items-start gap-2">
          <Checkbox
            inputId="reg-hukuk"
            checked={hukukiOnay}
            onChange={(e) => setHukukiOnay(e.checked ?? false)}
          />
          <label htmlFor="reg-hukuk" className="auth-page__checkbox-label m-0 cursor-pointer">
            <button type="button" className="auth-inline-link" onClick={metinAc('kvkk')}>
              KVKK metni
            </button>
            {' '}ve{' '}
            <button
              type="button"
              className="auth-inline-link"
              onClick={metinAc('kisiselAydinlatma')}
            >
              kişisel verilerin işlenmesine ilişkin aydınlatma metni
            </button>
            ’ni okudum; kişisel verilerimin işlenmesine{' '}
            <strong>açık rıza ve bilgilendirilmiş onay</strong> veriyorum.
          </label>
        </div>

        <div className="field mb-4 flex align-items-start gap-2">
          <Checkbox
            inputId="reg-sistem"
            checked={sistemOnay}
            onChange={(e) => setSistemOnay(e.checked ?? false)}
          />
          <label htmlFor="reg-sistem" className="auth-page__checkbox-label m-0 cursor-pointer">
            <button type="button" className="auth-inline-link" onClick={metinAc('kiralamaSistemi')}>
              Kiralama süreci ve platform kullanım özeti
            </button>
            ’ni okudum; rezervasyon adımlarına uygun davranacağımı kabul ediyorum.
          </label>
        </div>

        <Button
          label="Kayıt ol"
          icon="pi pi-user-plus"
          className="w-full auth-page__submit"
          loading={loading}
          onClick={() => void kayit()}
        />
        <Button
          label="Zaten hesabınız var mı? Giriş yapın"
          text
          type="button"
          className="w-full mt-3"
          onClick={() => navigate('/giris')}
        />
      </Card>

      <Dialog
        header={acikIcerik?.baslik ?? ''}
        visible={acikMetin !== null}
        onHide={() => setAcikMetin(null)}
        className="legal-text-dialog w-full max-w-screen-md"
        dismissableMask
        draggable={false}
        blockScroll
        footer={
          <Button type="button" label="Kapat" icon="pi pi-times" onClick={() => setAcikMetin(null)} />
        }
      >
        {acikIcerik && (
          <div className="legal-text-dialog__body" role="article">
            {acikIcerik.metin}
          </div>
        )}
      </Dialog>
    </div>
  );
}
