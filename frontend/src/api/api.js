// Daftar endpoint backend (base: /api/v1). Satu fungsi = satu endpoint.
import { request } from './client.js';

// ----- Auth -----
export const getMe = () => request('/auth/me');
export const login = (email, password) => request('/auth/login', { method: 'POST', body: { email, password } });

// ----- Dompet & kontak (semua role yang login) -----
export const getWallet = () => request('/wallet');
export const listContacts = () => request('/contacts');
export const getAccount = (identifier) => request(`/accounts/${identifier}`); // id_akun atau nomor_akun

// ----- Riwayat -----
export const listMyTransactions = (query) => request('/transactions', { query });
export const listMyInvoices = (query) => request('/invoices', { query });
export const getInvoice = (idInvoice) => request(`/invoices/${idInvoice}`);

// ----- Transfer (mahasiswa/toko) -----
export const createTransfer = ({ idPenerima, jumlah, pin, catatan, idempotencyKey }) =>
  request('/transfers', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: { id_penerima: idPenerima, jumlah, pin, catatan },
  });

// ----- Admin -----
export const adminListAccounts = (query) => request('/admin/accounts', { query });
export const adminAccountTransactions = (idAkun, query) =>
  request(`/admin/accounts/${idAkun}/transactions`, { query });
export const adminTopUp = ({ idPenerima, jumlah, idempotencyKey }) =>
  request('/admin/topup', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: { id_penerima: idPenerima, jumlah },
  });

// ----- Daftar akun & kontak baru -----
export const register = (payload) => request('/auth/register', { method: 'POST', body: payload });
export const addContact = (body) => request('/contacts', { method: 'POST', body });
