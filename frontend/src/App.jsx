import { Routes, Route, Navigate } from 'react-router-dom';
import PhoneFrame from './components/PhoneFrame.jsx';
import RequireRole from './components/RequireRole.jsx';
import RoleSelect from './pages/RoleSelect.jsx'; // sekarang berfungsi sebagai halaman login
// Mahasiswa & toko
import Home from './pages/mahasiswa/Home.jsx';
import Transfer from './pages/mahasiswa/Transfer.jsx';
import TransferPin from './pages/mahasiswa/TransferPin.jsx';
import TransferSuccess from './pages/mahasiswa/TransferSuccess.jsx';
// Dipakai bersama
import TopUp from './pages/TopUp.jsx';
import HistoryDetail from './pages/HistoryDetail.jsx';
import InvoiceDetail from './pages/InvoiceDetail.jsx';
// Admin
import AdminHome from './pages/admin/AdminHome.jsx';
import AdminTransactions from './pages/admin/AdminTransactions.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<PhoneFrame />}>
        <Route index element={<RoleSelect />} />

        {/* Mahasiswa & toko */}
        <Route element={<RequireRole role="user" />}>
          <Route path="home" element={<Home />} />
          <Route path="transfer" element={<Transfer />} />
          <Route path="transfer/pin" element={<TransferPin />} />
          <Route path="transfer/success" element={<TransferSuccess />} />
          <Route path="history" element={<HistoryDetail />} />
        </Route>

        {/* Admin */}
        <Route element={<RequireRole role="admin" />}>
          <Route path="admin" element={<AdminHome />} />
          <Route path="admin/topup/:accountId" element={<TopUp />} />
          <Route path="admin/transaksi/:kind" element={<AdminTransactions />} />
          <Route path="admin/history/:accountId" element={<HistoryDetail />} />
        </Route>

        {/* Semua yang sudah login */}
        <Route element={<RequireRole />}>
          <Route path="invoice/:invoiceId" element={<InvoiceDetail />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
