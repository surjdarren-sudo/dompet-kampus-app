import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../api/api.js';
import { useFetch } from '../hooks/useFetch.js';
import { formatDateTime, rupiah, trxCode } from '../utils/format.js';

// GET /invoices/:id  (hanya pemilik invoice atau admin)
export default function InvoiceDetail() {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const { data: inv, loading, error } = useFetch(() => api.getInvoice(invoiceId), [invoiceId]);

  if (loading) return <p className="loading">Memuat…</p>;
  if (error) {
    return (
      <div className="page">
        <p className="alert">{error.message}</p>
        <button className="btn btn--primary btn--block mt" onClick={() => navigate(-1)}>
          Kembali
        </button>
      </div>
    );
  }

  const rows = [
    ['Tanggal transaksi', formatDateTime(inv.tanggal_transaksi)],
    ['Nama penerima', inv.nama_penerima],
    ['No. Rek', inv.nomor_rekening_penerima],
    ['Tipe', inv.tipe === 'TOPUP' ? 'Top up' : 'Transfer'],
    ['Transaction ID', trxCode(inv.id_transaksi)],
  ];

  return (
    <div className="page">
      <div className="success">
        <div className="success__icon">✓</div>
        <h1 className="title title--sm">{inv.status === 'SUCCESS' ? 'Transaksi berhasil' : inv.status_label}</h1>
        <strong className="big-amount">{rupiah(inv.nominal_transfer)}</strong>
      </div>

      <dl className="detail-list">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <button className="btn btn--primary btn--block mt" onClick={() => navigate(-1)}>
        Kembali
      </button>
    </div>
  );
}
