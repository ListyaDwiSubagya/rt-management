import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard, Users, Home, FileText,
  CreditCard, TrendingDown, LogOut, Shield, ChevronRight
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard',    desc: 'Ringkasan data' },
  { to: '/penghuni',    icon: Users,            label: 'Penghuni',     desc: 'Kelola penghuni' },
  { to: '/rumah',       icon: Home,             label: 'Rumah',        desc: 'Kelola rumah' },
  { to: '/tagihan',     icon: FileText,         label: 'Tagihan',      desc: 'Iuran bulanan' },
  { to: '/pembayaran',  icon: CreditCard,       label: 'Pembayaran',   desc: 'Catat pembayaran' },
  { to: '/pengeluaran', icon: TrendingDown,     label: 'Pengeluaran',  desc: 'Pengeluaran RT' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col bg-surface-900 z-30">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-surface-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center shadow-glow">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-tight">RT Admin</h1>
            <p className="text-surface-400 text-xs">Sistem Administrasi RT</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-0.5">
        <p className="text-surface-500 text-[10px] font-semibold uppercase tracking-widest px-3 mb-2">
          Menu Utama
        </p>
        {navItems.map(({ to, icon: Icon, label, desc }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => clsx(
              'group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200',
              isActive
                ? 'bg-primary-500/20 text-primary-400'
                : 'text-surface-400 hover:bg-surface-800 hover:text-white'
            )}
          >
            {({ isActive }) => (
              <>
                <div className={clsx(
                  'w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 flex-shrink-0',
                  isActive
                    ? 'bg-primary-500/30 text-primary-400'
                    : 'bg-surface-800 text-surface-400 group-hover:bg-surface-700 group-hover:text-white'
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={clsx(
                    'text-sm font-semibold leading-tight',
                    isActive ? 'text-primary-400' : 'text-surface-300 group-hover:text-white'
                  )}>
                    {label}
                  </p>
                  <p className="text-[11px] text-surface-500 group-hover:text-surface-400 truncate">
                    {desc}
                  </p>
                </div>
                {isActive && (
                  <ChevronRight className="w-3.5 h-3.5 text-primary-400 flex-shrink-0" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile */}
      <div className="px-3 py-4 border-t border-surface-700/50">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface-800/50 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name || 'Admin'}</p>
            <p className="text-surface-400 text-xs truncate">{user?.email || ''}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-surface-400 
                     hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 group"
        >
          <div className="w-8 h-8 rounded-lg bg-surface-800 flex items-center justify-center 
                          group-hover:bg-red-500/20 transition-all duration-200">
            <LogOut className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold">Keluar</span>
        </button>
      </div>
    </aside>
  );
}