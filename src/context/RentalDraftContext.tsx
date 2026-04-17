import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AracDto, FiyatHesapDto } from '../api/types';

export interface RentalDraft {
  arac: AracDto | null;
  baslangic: Date | null;
  bitis: Date | null;
  sigortaKodu: string;
  ekstraIdleri: number[];
  /** Tüm filoda geçerli indirim kodu (isteğe bağlı) */
  indirimKodu: string;
  fiyat: FiyatHesapDto | null;
}

const defaultDraft: RentalDraft = {
  arac: null,
  baslangic: null,
  bitis: null,
  sigortaKodu: 'Yok',
  ekstraIdleri: [],
  indirimKodu: '',
  fiyat: null,
};

const RentalDraftContext = createContext<{
  draft: RentalDraft;
  setDraft: (u: Partial<RentalDraft>) => void;
  reset: () => void;
} | null>(null);

export function RentalDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraftState] = useState<RentalDraft>(defaultDraft);

  const setDraft = useCallback((u: Partial<RentalDraft>) => {
    setDraftState((d) => ({ ...d, ...u }));
  }, []);

  const reset = useCallback(() => setDraftState(defaultDraft), []);

  const value = useMemo(
    () => ({ draft, setDraft, reset }),
    [draft, setDraft, reset]
  );

  return (
    <RentalDraftContext.Provider value={value}>
      {children}
    </RentalDraftContext.Provider>
  );
}

export function useRentalDraft() {
  const ctx = useContext(RentalDraftContext);
  if (!ctx) throw new Error('RentalDraftProvider eksik');
  return ctx;
}
