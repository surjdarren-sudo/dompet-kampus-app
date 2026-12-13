import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const DOMAIN = '@campus.test';

// "budi" -> "budi@kampus.ac.id". Kalau sudah ada "@", dipakai apa adanya.
const toEmail = (value) => {
  const v = value.trim().toLowerCase();
  return v.includes('@') ? v : `${v}${DOMAIN}`;
};

// Langkah 1: pilih peran. Langkah 2: Masuk (semua peran) atau Daftar (khusus mahasiswa).
export default function RoleSelect() {
  const { login, register, logout } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState(null); // null | 'mahasiswa' | 'admin'
  const [mode, setMode] = useState('masuk'); // 'masuk' | 'daftar'
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setNama('');
    setEmail('');
    setPassword('');
    setPin('');
    setError('');
  };

  const pickRole = (r) => {
    setRole(r);
    setMode('masuk');
    reset();
  };

  const switchMode = (m) => {
    setMode(m);
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'daftar') {
      if (nama.trim().length < 2) return setError('Nama minimal 2 karakter.');
      if (password.length < 6) return setError('Password minimal 6 karakter.');
      if (!/^\d{4}$/.test(pin)) return setError('PIN harus 4 digit angka.');
    }

    setLoading(true);
    try {
      let user;
      if (mode === 'daftar') {
        user = await register({
          nama: nama.trim(),
          email: toEmail(email),
          password,
          role: 'MAHASISWA',
          pin,
        });
      } else {
        user = await login(toEmail(email), password);
      }

      const isAdmin = user.role === 'admin';
      if (isAdmin !== (role === 'admin')) {
        logout();
        setError(
          role === 'admin'
            ? 'Akun ini bukan akun Admin.'
            : 'Akun ini adalah akun Admin. Kembali dan pilih "Masuk sebagai Admin".'
        );
        return;
      }
      navigate(isAdmin ? '/admin' : '/home', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ----- Langkah 1: pilih peran -----
  if (!role) {
    return (
      <div className="page page--center">
        <div className="logo">DK</div>
        <h1 className="title">Dompet Kampus</h1>
        <p className="muted center">Pilih peran untuk masuk</p>

        <div className="stack stack--lg full">
          <button className="btn btn--primary btn--block" onClick={() => pickRole('mahasiswa')}>
            Masuk sebagai Mahasiswa
          </button>
          <button className="btn btn--dark btn--block" onClick={() => pickRole('admin')}>
            Masuk sebagai Admin
          </button>
        </div>
      </div>
    );
  }

  // ----- Langkah 2: form -----
  const isRegister = mode === 'daftar';
  return (
    <div className="page page--center">
      <div className="logo">DK</div>
      <h1 className="title">{role === 'admin' ? 'Masuk Admin' : isRegister ? 'Daftar Akun' : 'Masuk Mahasiswa'}</h1>

      {role === 'mahasiswa' && (
        <div className="auth-tabs full">
          <button
            type="button"
            className={`btn btn--sm ${!isRegister ? 'btn--primary' : 'btn--soft'}`}
            onClick={() => switchMode('masuk')}
          >
            Masuk
          </button>
          <button
            type="button"
            className={`btn btn--sm ${isRegister ? 'btn--primary' : 'btn--soft'}`}
            onClick={() => switchMode('daftar')}
          >
            Daftar
          </button>
        </div>
      )}

      <form className="stack stack--lg full" onSubmit={submit}>
        {isRegister && (
          <input
            className="input"
            placeholder="Nama lengkap"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
          />
        )}
        <input
          className="input"
          type="text"
          placeholder="Email atau username"
          autoComplete="username"
          autoCapitalize="none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input"
          type="password"
          placeholder="Password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {isRegister && (
          <input
            className="input"
            type="password"
            inputMode="numeric"
            placeholder="PIN transfer (4 digit)"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            required
          />
        )}
        {error && <p className="alert">{error}</p>}
        <button className="btn btn--primary btn--block" disabled={loading}>
          {loading ? 'Memproses…' : isRegister ? 'Daftar' : 'Masuk'}
        </button>
      </form>

      {isRegister && <p className="hint">Saldo awal Rp 0. Minta Admin untuk top up.</p>}

      <button type="button" className="link" onClick={() => pickRole(null)}>
        ← Ganti peran
      </button>
    </div>
  );
}
