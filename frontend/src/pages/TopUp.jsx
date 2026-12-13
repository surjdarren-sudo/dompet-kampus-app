import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../api/api.js';
import { newIdempotencyKey } from '../api/client.js';
import { useFetch } from '../hooks/useFetch.js';
import PageHeader from '../components/PageHeader.jsx';
import Modal from '../components/Modal.jsx';
import { rupiah } from '../utils/format.js';

const QUICK = [50000, 100000, 200000, 500000];

// Hanya admin: /admin/topup/:accountId → GET /accounts/:id lalu POST /admin/topup
export default function TopUp() {
  const { accountId } = useParams();
  const navigate = useNavigate();
  const { data: target, loading, error: loadError } = useFetch(() => api.getAccount(accountId), [accountId]);

  const [amountText, setAmountText] = useState('');
  const [step, setStep] = useState('form'); // form | confirm | done
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [newSaldo, setNewSaldo] = useState(null);
  const keyRef = useRef(null); // kunci idempotensi dibuat saat menekan Send

  const amount = Number(amountText || 0);

  const openConfirm = () => {
    keyRef.current = newIdempotencyKey();
    setStep('confirm');
  };

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await api.adminTopUp({
        idPenerima: target.id_akun,
        jumlah: amount,
        idempotencyKey: keyRef.current,
      });
      setNewSaldo(result.saldo_penerima);
      setStep('done');
    } catch (e) {
      setError(e.message);
      setStep('form');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="loading">Memuat…</p>;
  if (loadError) {
    return (
      <div className="page">
        <PageHeader title="Top up" />
        <p className="alert">{loadError.message}</p>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title="Top up" />

      <div className="summary">
        <div>
          <span>Nama akun</span>
          <strong>{target.nama}</strong>
        </div>
        <div>
          <span>Nomor akun</span>
          <strong>{target.nomor_akun}</strong>
        </div>
      </div>

      <div className="field mt">
        <label htmlFor="nominal">Nominal top up</label>
        <div className="input-money">
          <span>Rp</span>
          <input
            id="nominal"
            inputMode="numeric"
            placeholder="0"
            value={amount ? amount.toLocaleString('id-ID') : ''}
            onChange={(e) => {
              setError('');
              setAmountText(e.target.value.replace(/\D/g, '').slice(0, 9));
            }}
          />
        </div>
        {error && <small className="field__error">{error}</small>}
      </div>

      <div className="chips">
        {QUICK.map((q) => (
          <button key={q} className="chip" onClick={() => setAmountText(String(q))}>
            {rupiah(q)}
          </button>
        ))}
      </div>

      <button className="btn btn--primary btn--block mt" disabled={amount <= 0} onClick={openConfirm}>
        Send
      </button>

      {step === 'confirm' && (
        <Modal onClose={() => setStep('form')}>
          <h3>Konfirmasi top up</h3>
          <p className="modal__text">
            Top up <strong>{rupiah(amount)}</strong> ke akun <strong>{target.nama}</strong> ({target.nomor_akun})?
          </p>
          <div className="modal__actions">
            <button className="btn btn--soft" onClick={() => setStep('form')}>
              Batal
            </button>
            <button className="btn btn--primary" onClick={submit} disabled={busy}>
              {busy ? 'Memproses…' : 'Konfirmasi'}
            </button>
          </div>
        </Modal>
      )}

      {step === 'done' && (
        <Modal>
          <div className="success success--modal">
            <div className="success__icon">✓</div>
            <h3>Top up berhasil</h3>
            <p className="modal__text">
              Saldo baru: <strong>{rupiah(newSaldo)}</strong>
            </p>
          </div>
          <button className="btn btn--primary btn--block" onClick={() => navigate('/admin', { replace: true })}>
            Kembali
          </button>
        </Modal>
      )}
    </div>
  );
}
