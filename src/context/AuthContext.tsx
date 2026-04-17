import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { GirisYaniti, KullaniciOzeti } from '../api/types';
import { api } from '../api/client';

interface AuthState {
  token: string | null;
  kullanici: KullaniciOzeti | null;
}

const AuthContext = createContext<{
  auth: AuthState;
  setAuth: (g: GirisYaniti) => void;
  logout: () => void;
  refreshProfil: () => Promise<void>;
} | null>(null);

function loadStored(): AuthState {
  const token = localStorage.getItem('token');
  const raw = localStorage.getItem('kullanici');
  if (!token || !raw) return { token: null, kullanici: null };
  try {
    return { token, kullanici: JSON.parse(raw) as KullaniciOzeti };
  } catch {
    return { token: null, kullanici: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuthState] = useState<AuthState>(loadStored);

  const setAuth = useCallback((g: GirisYaniti) => {
    localStorage.setItem('token', g.token);
    localStorage.setItem('kullanici', JSON.stringify(g.kullanici));
    setAuthState({ token: g.token, kullanici: g.kullanici });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('kullanici');
    setAuthState({ token: null, kullanici: null });
  }, []);

  const refreshProfil = useCallback(async () => {
    if (!auth.token) return;
    const { data } = await api.get<KullaniciOzeti>('/api/auth/me');
    localStorage.setItem('kullanici', JSON.stringify(data));
    setAuthState((s) => ({ ...s, kullanici: data }));
  }, [auth.token]);

  const value = useMemo(
    () => ({ auth, setAuth, logout, refreshProfil }),
    [auth, setAuth, logout, refreshProfil]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('AuthProvider eksik');
  return ctx;
}
