import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import * as api from '../../api/api.js';
import { useApp } from '../../context/AppContext.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import PinPad from '../../components/PinPad.jsx';
import { rupiah } from '../../utils/format.js';

export default function TransferPin() {
  const { draft, setSaldo } = useApp();
  const navigate = useNavigate();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Begitu 4 digit terisi, kirim ke server: POST /transfers (PIN diperiksa oleh backend)
  useEffect(() => {
    if (pin.length !== 4 || submitting || !draft) return;
    setSubmitting(true);

    api
      .createTransfer({
        idPenerima: draft.toId,
        jumlah: draft.amount,
        pin,
        idempotencyKey: draft.idempotencyKey,
      })
      .then((result) => {
        setSaldo(result.sisa_saldo);
        // Hasil dibawa ke halaman sukses lewat state navigasi
        navigate('/transfer/success', { replace: true, state: { result } });
      })
      .catch((e) => {
        setError(e.code === 'INVALID_PIN' ? 'PIN salah, coba lagi' : e.message);
        setTimeout(() => setPin(''), 450);
      })
      .finally(() => setSubmitting(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  if (!draft) return <Navigate to="/transfer" replace />;

  return (
    <div className="page page--pin">
      <PageHeader title="Masukkan PIN" />
      <p className="muted center">
        Transfer {rupiah(draft.amount)} ke {draft.toNama}
      </p>

      <div className="pin-wrap">
        <PinPad
          value={pin}
          onChange={(v) => {
            if (submitting) return; // cegah input saat request berjalan
            setError('');
            setPin(v);
          }}
          error={Boolean(error)}
        />
        <p className="field__error center" role="alert">
          {submitting ? 'Memproses…' : error}
        </p>
      </div>
    </div>
  );
}
