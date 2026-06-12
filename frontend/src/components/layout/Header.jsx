import { useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, Search } from 'lucide-react';

const pageTitles = {
  '/dashboard':   { title: 'Dashboard',    subtitle: 'Selamat datang kembali' },
  '/penghuni':    { title: 'Penghuni',      subtitle: 'Kelola data penghuni perumahan' },
  '/rumah':       { title: 'Rumah',         subtitle: 'Kelola data rumah perumahan' },
  '/tagihan':     { title: 'Tagihan',       subtitle: 'Kelola tagihan iuran bulanan' },
  '/pembayaran':  { title: 'Pembayaran',    subtitle: 'Catat dan kelola pembayaran iuran' },
  '/pengeluaran': { title: 'Pengeluaran',   subtitle: 'Kelola pengeluaran RT' },
};

export default function Header() {
  const { pathname } = useLocation();
  const { user }     = useAuth();
  const page = pageTitles[pathname] || { title: 'RT Admin', subtitle: '' };

  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <header className="h-16 bg-white border-b border-surface-100 flex items-center px-6 gap-4 sticky top-0 z-20">
      {/* Page Title */}
      <div className="flex-1">
        <h2 className="text-lg font-bold text-surface-900 leading-tight">{page.title}</h2>
        <p className="text-xs text-surface-400">{page.subtitle}</p>
      </div>

      {/* Date */}
      <div className="hidden md:block text-right">
        <p className="text-xs text-surface-400 capitalize">{dateStr}</p>
      </div>

      {/* Notification */}
      <button className="relative w-9 h-9 flex items-center justify-center rounded-xl 
                         bg-surface-50 hover:bg-surface-100 text-surface-500 
                         transition-all duration-200 border border-surface-200">
        <Bell className="w-4 h-4" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
      </button>

      {/* Avatar */}
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 
                      flex items-center justify-center shadow-sm cursor-pointer">
        <span className="text-white text-sm font-bold">
          {user?.name?.charAt(0)?.toUpperCase() || 'A'}
        </span>
      </div>
    </header>
  );
}