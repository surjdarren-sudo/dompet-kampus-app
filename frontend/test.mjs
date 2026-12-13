import { initialDb } from './src/data/mockDb.js';
import { applyTransaction } from './src/utils/ledger.js';

const saldo = (db, id) => db.dompet.find((d) => d.id_akun === id).saldo;

const r = applyTransaction(initialDb, { tipe: 'transfer', fromId: 1, toId: 4, amount: 50000, actorId: 1 });
console.log('Budi:', saldo(initialDb, 1), '->', saldo(r.db, 1));
console.log('Kantin:', saldo(initialDb, 4), '->', saldo(r.db, 4));

try {
  applyTransaction(initialDb, { tipe: 'transfer', fromId: 3, toId: 4, amount: 9e9, actorId: 3 });
} catch (e) {
  console.log('Ditolak:', e.message);
}