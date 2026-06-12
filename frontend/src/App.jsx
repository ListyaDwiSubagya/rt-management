import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Penghuni from './pages/penghuni/Penghuni';
import Rumah from './pages/rumah/Rumah';
import Tagihan from './pages/tagihan/Tagihan';
import Pembayaran from './pages/pembayaran/Pembayaran';
import Pengeluaran from './pages/pengeluaran/Pengeluaran';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"   element={<Dashboard />} />
          <Route path="penghuni"    element={<Penghuni />} />
          <Route path="rumah"       element={<Rumah />} />
          <Route path="tagihan"     element={<Tagihan />} />
          <Route path="pembayaran"  element={<Pembayaran />} />
          <Route path="pengeluaran" element={<Pengeluaran />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}