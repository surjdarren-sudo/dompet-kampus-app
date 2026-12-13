import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

// Backend punya 3 role: admin, mahasiswa, toko. Mahasiswa & toko memakai halaman yang sama
// (grup "user"), admin punya grup sendiri.
export default function RequireRole({ role }) {
  const { me, booting } = useApp();

  if (booting) return <p className="loading">Memuat…</p>;
  if (!me) return <Navigate to="/" replace />;

  const group = me.role === 'admin' ? 'admin' : 'user';
  if (role && group !== role) {
    return <Navigate to={group === 'admin' ? '/admin' : '/home'} replace />;
  }
  return <Outlet />;
}
