import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { api } from '../api/client';
import type { GirisYaniti } from '../api/types';
import { useAuth } from '../context/AuthContext';
import { axiosHataMetni } from '../utils/validationError';

export default function LoginPage() {
  const navigate = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const { setAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const giris = async () => {
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post<GirisYaniti>('/api/auth/login', {
        email,
        sifre,
      });
      setAuth(data);
      navigate(loc.state?.from ?? '/');
    } catch (e: unknown) {
      setErr(axiosHataMetni(e, 'Giriş başarısız. Bilgilerinizi kontrol ediniz.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-page__hero border-round-xl p-4 md:p-5 mb-4">
        <p className="auth-page__eyebrow m-0 mb-2">Hesap</p>
        <h1 className="auth-page__title app-font-display m-0 mb-2">Giriş yap</h1>
        <p className="auth-page__lead m-0">
          E-posta ve şifrenizle hesabınıza giriş yapın. Rezervasyonlarınız ve profil bilgileriniz panelden
          yönetilir.
        </p>
      </section>

      <Card className="auth-page__card border-round-xl shadow-2 border-none">
        {err && (
          <Message severity="error" text={err} className="w-full mb-3 border-round-lg" />
        )}
        <div className="field mb-3">
          <label htmlFor="login-email" className="block mb-2 font-medium">
            E-posta
          </label>
          <InputText
            id="login-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full"
            autoComplete="email"
          />
        </div>
        <div className="field mb-4">
          <label htmlFor="login-sifre" className="block mb-2 font-medium">
            Şifre
          </label>
          <Password
            id="login-sifre"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            className="w-full"
            inputClassName="w-full"
            toggleMask
            feedback={false}
            autoComplete="current-password"
          />
        </div>
        <Button
          label="Giriş yap"
          icon="pi pi-sign-in"
          className="w-full auth-page__submit"
          loading={loading}
          onClick={() => void giris()}
        />
        <Button
          label="Hesabınız yok mu? Kayıt olun"
          text
          type="button"
          className="w-full mt-3"
          onClick={() => navigate('/kayit')}
        />
      </Card>
    </div>
  );
}
