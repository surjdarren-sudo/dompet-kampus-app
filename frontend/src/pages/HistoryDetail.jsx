import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../api/api.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import PageHeader from '../components/PageHeader.jsx';
import Calendar from '../components/Calendar.jsx';
import InvoiceItem from '../components/InvoiceItem.jsx';
import { formatDate, toDateKey } from '../utils/format.js';

// /history                 → riwayat akun sendiri   (GET /invoices)
// /admin/history/:accountId → riwayat akun pilihan admin (GET /admin/accounts/:id/transactions)
export default function HistoryDetail() {
  const { accountId } = useParams();
  const { me } = useApp();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null); // 'YYYY-MM-DD' atau null

  const isAdminView = Boolean(accountId);
  const id = isAdminView ? Number(accountId) : me.id_akun;

  const { data, loading, error } = useFetch(
    () => (isAdminView ? api.adminAccountTransactions(id, { limit: 100 }) : api.listMyInvoices({ limit: 100 })),
    [id]
  );

  // Maksimal 100 transaksi terbaru (batas API); penyaringan tanggal dilakukan di sini
  const all = data?.items ?? [];
  const marked = new Set(all.map((i) => toDateKey(i.waktu_transaksi)));
  const list = selected ? all.filter((i) => toDateKey(i.waktu_transaksi) === selected) : all;
  const title = isAdminView ? (data?.akun?.nama ?? 'Riwayat akun') : 'Detail history';

  return (
    <div className="page">
      <PageHeader title={title} />

      <Calendar marked={marked} selected={selected} onSelect={setSelected} />

      <div className="section__head mt">
        <h2>{selected ? formatDate(selected) : 'Semua transaksi'}</h2>
        {selected && (
          <button className="link" onClick={() => setSelected(null)}>
            Reset
          </button>
        )}
      </div>

      <div className="stack">
        {loading && <p className="loading">Memuat…</p>}
        {error && <p className="alert">{error.message}</p>}
        {!loading && !error && list.length === 0 && <p className="empty">Tidak ada transaksi.</p>}
        {list.map((item) => (
          <InvoiceItem
            key={item.id_transaksi}
            item={item}
            viewerId={id}
            onClick={item.id_invoice ? () => navigate(`/invoice/${item.id_invoice}`) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
