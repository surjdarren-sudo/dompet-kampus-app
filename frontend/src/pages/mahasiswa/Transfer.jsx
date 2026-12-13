import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../../api/api.js';
import { newIdempotencyKey } from '../../api/client.js';
import { useApp } from '../../context/AppContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import PageHeader from '../../components/PageHeader.jsx';
import Avatar from '../../components/Avatar.jsx';
import Modal from '../../components/Modal.jsx';
import { rupiah } from '../../utils/format.js';

export default function Transfer() {
  const { saldo, setDraft } = useApp();
  const navigate = useNavigate();

  // Daftar penerima = kontak milik akun yang login → GET /contacts → { items: [...] }
  const { data, loading, error: loadError, reload } = useFetch(() => api.listContacts(), []);
  const allContacts = data?.items ?? [];

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null); // id_kontak_user = id_akun penerima
  const [amountText, setAmountText] = useState('');
  const [confirming, setConfirming] = useState(false);

  // Tambah kontak lewat nomor akun → POST /contacts
  const [newNomor, setNewNomor] = useState('');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');

  const amount = Number(amountText || 0);
  const contacts = allContacts.filter(
    (c) =>
      c.nama.toLowerCase().includes(query.toLowerCase()) ||
      c.nomor_akun.toLowerCase().includes(query.toLowerCase())
  );
  const receiver = allContacts.find((c) => c.id_kontak_user === selectedId);

  const error = amount > saldo ? 'Saldo tidak cukup' : '';
  const canSend = Boolean(selectedId) && amount > 0 && !error;

  const addContact = async (e) => {
    e.preventDefault();
    setAddError('');
    setAdding(true);
    try {
      const created = await api.addContact({ nomor_akun: newNomor.trim() });
      setNewNomor('');
      setSelectedId(created.id_kontak_user);
      reload();
    } catch (err) {
      setAddError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const proceed = () => {
    // Kunci idempotensi dibuat SEKALI di sini. Kalau request terkirim dua kali (klik ganda,
    // jaringan putus lalu ulang), server tahu itu transaksi yang sama dan tidak memotong saldo dua kali.
    setDraft({
      toId: receiver.id_kontak_user,
      toNama: receiver.nama,
      toNomor: receiver.nomor_akun,
      amount,
      idempotencyKey: newIdempotencyKey(),
    });
    navigate('/transfer/pin');
  };

  return (
    <div className="page">
      <PageHeader title="Transfer" />

      <input
        className="input"
        placeholder="Cari nama atau nomor akun"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="stack mt">
        {loading && <p className="loading">Memuat kontak…</p>}
        {loadError && <p className="alert">{loadError.message}</p>}
        {!loading && !loadError && contacts.length === 0 && <p className="empty">Kontak tidak ditemukan.</p>}
        {contacts.map((c) => (
          <button
            key={c.id_kontak}
            className={`contact ${selectedId === c.id_kontak_user ? 'is-selected' : ''}`}
            onClick={() => setSelectedId(c.id_kontak_user)}
          >
            <Avatar name={c.nama} />
            <span className="contact__info">
              <strong>{c.nama}</strong>
              <small>{c.nomor_akun}</small>
            </span>
            <span className="contact__check">✓</span>
          </button>
        ))}
      </div>

      <form className="add-contact mt" onSubmit={addContact}>
        <input
          className="input"
          placeholder="Tambah kontak: nomor akun"
          value={newNomor}
          onChange={(e) => setNewNomor(e.target.value)}
        />
        <button className="btn btn--soft btn--sm" disabled={adding || !newNomor.trim()}>
          {adding ? '…' : 'Tambah'}
        </button>
      </form>
      {addError && <p className="alert mt">{addError}</p>}

      <div className="field mt">
        <label htmlFor="nominal">Nominal transfer</label>
        <div className="input-money">
          <span>Rp</span>
          <input
            id="nominal"
            inputMode="numeric"
            placeholder="0"
            value={amount ? amount.toLocaleString('id-ID') : ''}
            onChange={(e) => setAmountText(e.target.value.replace(/\D/g, '').slice(0, 9))}
          />
        </div>
        <small className={error ? 'field__error' : 'muted'}>{error || `Saldo tersedia ${rupiah(saldo)}`}</small>
      </div>

      <button className="btn btn--primary btn--block mt" disabled={!canSend} onClick={() => setConfirming(true)}>
        Send
      </button>

      {confirming && receiver && (
        <Modal onClose={() => setConfirming(false)}>
          <h3>Konfirmasi transfer</h3>
          <p className="modal__text">
            Transfer <strong>{rupiah(amount)}</strong> kepada:
          </p>
          <div className="summary">
            <div>
              <span>Nama</span>
              <strong>{receiver.nama}</strong>
            </div>
            <div>
              <span>Nomor akun</span>
              <strong>{receiver.nomor_akun}</strong>
            </div>
          </div>
          <div className="modal__actions">
            <button className="btn btn--soft" onClick={() => setConfirming(false)}>
              Batal
            </button>
            <button className="btn btn--primary" onClick={proceed}>
              Lanjutkan
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
