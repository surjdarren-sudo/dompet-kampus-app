import { Navigate, useNavigate, useParams } from 'react-router-dom';
import * as api from '../../api/api.js';
import { useFetch } from '../../hooks/useFetch.js';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';

const KIND = {
  toko: { title: 'Transaksi toko', role: 'TOKO' },
  user: { title: 'Transaksi user', role: 'MAHASISWA' },
};

export default function AdminTransactions() {
  const { kind } = useParams();
  const navigate = useNavigate();
  const config = KIND[kind];

  // Filter role dikerjakan server: GET /admin/accounts?role=toko
  const { data, loading, error } = useFetch(
    () => api.adminListAccounts({ role: config?.role, limit: 100 }),
    [kind]
  );

  if (!config) return <Navigate to="/admin" replace />;

  return (
    <div className="page">
      <PageHeader title={config.title} />
      {loading && <p className="loading">Memuat…</p>}
      {error && <p className="alert">{error.message}</p>}
      <div className="tiles tiles--grid">
        {(data?.items ?? []).map((a) => (
          <button key={a.id_akun} className="tile" onClick={() => navigate(`/admin/history/${a.id_akun}`)}>
            <Avatar name={a.nama} size="lg" />
            <span>{a.nama}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
