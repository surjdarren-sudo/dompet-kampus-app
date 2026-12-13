import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../api/api.js';
import { getToken, setToken } from '../api/client.js';

// Context hanya menyimpan: siapa yang login, saldonya, dan data transfer sementara.
// Data lain (kontak, riwayat, invoice) diambil langsung dari API di tiap halaman.
const AppContext = createContext(null);

const toMe = (u) => ({ id_akun: u.id_akun, nama: u.nama, nomor_akun: u.nomor_akun, role: String(u.role).toLowerCase(), email: u.email });

export function AppProvider({ children }) {
  const [me, setMe] = useState(null);
  const [saldo, setSaldo] = useState(0);
  const [booting, setBooting] = useState(Boolean(getToken())); // true = sedang memulihkan sesi
  const [draft, setDraft] = useState(null); // { toId, toNama, toNomor, amount, idempotencyKey }

  // Refresh halaman: kalau token masih tersimpan, pulihkan sesi dari GET /wallet
  useEffect(() => {
    if (!getToken()) return;
    api
      .getMe()
      .then((r) => {
        setMe(toMe(r.user));
        setSaldo(r.dompet?.saldo ?? 0);
      })
      .catch(() => setToken(null))
      .finally(() => setBooting(false));
  }, []);

  // Token ditolak server (kedaluwarsa) → keluar
  useEffect(() => {
    const onUnauthorized = () => {
      setMe(null);
      setDraft(null);
    };
    window.addEventListener('dk:unauthorized', onUnauthorized);
    return () => window.removeEventListener('dk:unauthorized', onUnauthorized);
  }, []);

  const value = useMemo(() => {
    // Login dan register membalas bentuk yang sama: { token, user, dompet }
    const startSession = (result) => {
      setToken(result.token);
      setMe(toMe(result.user));
      setSaldo(result.dompet?.saldo ?? 0);
      return toMe(result.user);
    };

    return {
      me,
      saldo,
      setSaldo,
      booting,
      draft,
      setDraft,
      login: async (email, password) => startSession(await api.login(email, password)),
      register: async (payload) => startSession(await api.register(payload)),
      logout: () => {
        setToken(null);
        setMe(null);
        setDraft(null);
        setSaldo(0);
      },
      refreshWallet: async () => {
        const w = await api.getMe();
        setSaldo(r.dompet?.saldo ?? 0);
        return w;
      },
    };
  }, [me, saldo, booting, draft]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus dipakai di dalam <AppProvider>');
  return ctx;
};
