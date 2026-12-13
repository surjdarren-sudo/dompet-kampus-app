import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../../api/api.js';
import { useApp } from '../../context/AppContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import InvoiceItem from '../../components/InvoiceItem.jsx';
import Modal from '../../components/Modal.jsx';
import { rupiah } from '../../utils/format.js';

export default function Home() {
  const { me, saldo, refreshWallet, logout } = useApp();
  const navigate = useNavigate();
  const [showTopUpInfo, setShowTopUpInfo] = useState(false);

  // Saldo terbaru dari server setiap Home dibuka
  useEffect(() => {
    refreshWallet().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Transaksi terbaru = transfer keluar, 3 terbaru → GET /transactions?direction=out&tipe=TRANSFER
  const { data, loading, error } = useFetch(
    () => api.listMyTransactions({ limit: 5 }),
    []
  );
  const spending = data?.items ?? [];

  return (
    <div className="page">
      <header className="home-head">
        <div>
          <p className="muted">Selamat datang,</p>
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

      <section className="balance-card">
        <span className="balance-card__label">Saldo akun</span>
        <strong className="balance-card__value">{rupiah(saldo)}</strong>
        <span className="balance-card__acc">No. {me.nomor_akun}</span>
      </section>

      <div className="quick-actions">
        <button className="quick-action" onClick={() => navigate('/transfer')}>
          <span className="quick-action__icon">↗</span>
          Transfer
        </button>
        <button className="quick-action" onClick={() => setShowTopUpInfo(true)}>
          <span className="quick-action__icon">＋</span>
          Top up
        </button>
      </div>

      <section className="section">
        <div className="section__head">
          <h2>Transaksi terbaru</h2>
        </div>

        <div className="stack">
          {loading && <p className="loading">Memuat…</p>}
          {error && <p className="alert">{error.message}</p>}
          {!loading && !error && spending.length === 0 && <p className="empty">Belum ada transaksi.</p>}
          {spending.map((item) => (
            <InvoiceItem
              key={item.id_transaksi}
              item={item}
              viewerId={me.id_akun}
              onClick={item.id_invoice ? () => navigate(`/invoice/${item.id_invoice}`) : undefined}
            />
          ))}
        </div>

        <button className="btn btn--soft btn--block mt" onClick={() => navigate('/history')}>
          Open detail
        </button>
      </section>

      {showTopUpInfo && (
        <Modal onClose={() => setShowTopUpInfo(false)}>
          <h3>Top up saldo</h3>
          <p className="modal__text">
            Top up dilakukan oleh <strong>Admin kampus</strong>. Sebutkan nomor akun Anda:
          </p>
          <div className="summary">
            <div>
              <span>Nomor akun</span>
              <strong>{me.nomor_akun}</strong>
            </div>
          </div>
          <button className="btn btn--primary btn--block mt" onClick={() => setShowTopUpInfo(false)}>
            Mengerti
          </button>
        </Modal>
      )}
    </div>
  );
}

