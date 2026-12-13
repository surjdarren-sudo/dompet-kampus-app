import Avatar from './Avatar.jsx';
import { formatDateTime, rupiah } from '../utils/format.js';

// Satu baris riwayat. `item` berbentuk data dari API (/transactions, /invoices, /admin/accounts/:id/transactions):
// { tipe, jumlah, waktu_transaksi, pengirim, penerima }.  `viewerId` = akun yang sedang "dilihat".
export default function InvoiceItem({ item, viewerId, onClick }) {
  const incoming = item.penerima.id_akun === viewerId;
  const isTopUp = item.tipe === 'TOPUP';
  const other = incoming ? item.pengirim : item.penerima;

  const title = isTopUp ? 'Top up saldo' : `${incoming ? 'Dari' : 'Ke'} ${other?.nama ?? '-'}`;
  const sub = isTopUp ? 'Top up' : incoming ? 'Transfer masuk' : 'Transfer keluar';
  const name = isTopUp ? item.penerima.nama : (other?.nama ?? '?');

  return (
    <button className="invoice-item" onClick={onClick} disabled={!onClick}>
      <Avatar name={name} />
      <span className="invoice-item__info">
        <strong>{title}</strong>
        <small>
          {sub} · {formatDateTime(item.waktu_transaksi)}
        </small>
      </span>
      <span className={`amount ${incoming ? 'amount--in' : 'amount--out'}`}>
        {incoming ? '+' : '−'}
        {rupiah(item.jumlah)}
      </span>
    </button>
  );
}
