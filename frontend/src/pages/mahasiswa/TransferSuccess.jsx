import { useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import InvoiceItem from '../../components/InvoiceItem.jsx';
import { formatDateTime, rupiah } from '../../utils/format.js';

export default function TransferSuccess() {
  const { state } = useLocation();
  const { me, setDraft } = useApp();
  const navigate = useNavigate();
  const result = state?.result;


  useEffect(() => setDraft(null), [setDraft]);

  if (!result) return <Navigate to="/home" replace />;

 
  const item = {
    tipe: 'TRANSFER',
    jumlah: result.jumlah_transfer,
    waktu_transaksi: result.transaksi.waktu_transaksi,
    pengirim: { id_akun: me.id_akun, nama: me.nama },
    penerima: result.akun_tujuan,
  };

  return (
    <div className="page">
      <div className="success">
        <div className="success__icon">✓</div>
        <h1 className="title title--sm">Transfer berhasil!</h1>
        <p className="muted">{formatDateTime(result.transaksi.waktu_transaksi)}</p>
      </div>

      <div className="summary">
        <div>
          <span>Sisa saldo</span>
          <strong>{rupiah(result.sisa_saldo)}</strong>
        </div>
        <div>
          <span>Jumlah transfer</span>
          <strong>{rupiah(result.jumlah_transfer)}</strong>
        </div>
      </div>

      <h2 className="subhead">Invoice</h2>
      <InvoiceItem
        item={item}
        viewerId={me.id_akun}
        onClick={() => navigate(`/invoice/${result.invoice.id_invoice}`)}
      />

      <button className="btn btn--primary btn--block mt" onClick={() => navigate('/home', { replace: true })}>
        Kembali ke beranda
      </button>
    </div>
  );
}
