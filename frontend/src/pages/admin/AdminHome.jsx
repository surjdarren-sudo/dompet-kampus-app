import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../../api/api.js';
import { useApp } from '../../context/AppContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import Avatar from '../../components/Avatar.jsx';
import { rupiah } from '../../utils/format.js';

// GET /admin/accounts → daftar akun beserta saldo (dompet.saldo)
export default function AdminHome() {
  const { me, logout } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const { data, loading, error } = useFetch(() => api.adminListAccounts({ limit: 100 }), []);
  const accounts = (data?.items ?? []).filter((a) => a.role !== 'ADMIN');
  const tokos = accounts.filter((a) => a.role === 'TOKO');
  const users = accounts.filter((a) => a.role === 'MAHASISWA');
  const topupTargets = accounts.filter((a) => a.nama.toLowerCase().includes(query.toLowerCase()));

  // Dipanggil sebagai fungsi biasa (bukan <Group />) supaya tidak di-remount tiap render
  const renderGroup = ({ title, list, kind }) => (
    <div className="group" key={kind}>
      <div className="section__head">
        <h3>{title}</h3>
        <button className="link" onClick={() => navigate(`/admin/transaksi/${kind}`)}>
          Lihat semua
        </button>
      </div>
      <div className="tiles">
        {list.slice(0, 3).map((a) => (
          <button key={a.id_akun} className="tile" onClick={() => navigate(`/admin/history/${a.id_akun}`)}>
            <Avatar name={a.nama} />
            <span>{a.nama}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="page">
      <header className="home-head">
        <div>
          <p className="muted">Panel admin</p>
          <h1 className="title title--sm">{me.nama}</h1>
        </div>
        <button
          className="btn btn--ghost btn--sm"
          onClick={() => {
            logout();
            navigate('/', { replace: true });
          }}
        >
          Keluar
        </button>
      </header>

      {loading && <p className="loading">Memuat…</p>}
      {error && <p className="alert">{error.message}</p>}

      <section className="section">
        <div className="section__head">
          <h2>Top up akun</h2>
        </div>
        <input
          className="input"
          placeholder="Cari akun"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="stack mt scroll-box">
          {topupTargets.map((a) => (
            <div key={a.id_akun} className="contact contact--static">
              <Avatar name={a.nama} />
              <span className="contact__info">
                <strong>{a.nama}</strong>
                <small>
                  {a.nomor_akun} · {rupiah(a.dompet?.saldo ?? 0)}
                </small>
              </span>
              <button className="btn btn--primary btn--sm" onClick={() => navigate(`/admin/topup/${a.id_akun}`)}>
                Top up
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>History transaksi</h2>
        </div>
        {renderGroup({ title: 'Toko', list: tokos, kind: 'toko' })}
        {renderGroup({ title: 'User', list: users, kind: 'user' })}
      </section>
    </div>
  );
}
