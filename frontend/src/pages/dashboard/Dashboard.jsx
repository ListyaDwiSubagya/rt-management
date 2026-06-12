import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import {
  Home, Users, FileText, TrendingDown,
  TrendingUp, Wallet, AlertCircle, CheckCircle2,
  ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';

const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

function StatCard({ icon: Icon, label, value, sub, color, trend }) {
  return (
    <div className="card flex items-start gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-surface-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-surface-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-surface-400 mt-0.5">{sub}</p>}
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${
          trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
        }`}>
          {trend >= 0
            ? <ArrowUpRight className="w-3 h-3" />
            : <ArrowDownRight className="w-3 h-3" />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}

const formatRupiah = (val) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-surface-200 rounded-xl shadow-card p-3 text-xs">
      <p className="font-semibold text-surface-700 mb-2">{BULAN[label - 1]}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-surface-500 capitalize">{p.name}:</span>
          <span className="font-semibold text-surface-800">{formatRupiah(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const tahun = new Date().getFullYear();

  const { data: summary, isLoading: loadSummary } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard').then(r => r.data),
  });

  const { data: tahunan, isLoading: loadTahunan } = useQuery({
    queryKey: ['laporan-tahunan', tahun],
    queryFn: () => api.get('/laporan/tahunan', { params: { tahun } }).then(r => r.data),
  });

  const chartData = tahunan?.data?.map(d => ({
    ...d,
    bulanLabel: BULAN[d.bulan - 1],
  })) || [];

  if (loadSummary || loadTahunan) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Home}
          label="Total Rumah"
          value={summary?.total_rumah || 0}
          sub={`${summary?.rumah_dihuni || 0} dihuni · ${summary?.rumah_kosong || 0} kosong`}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          icon={Users}
          label="Total Penghuni"
          value={summary?.total_penghuni || 0}
          sub="Penghuni terdaftar"
          color="bg-violet-50 text-violet-600"
        />
        <StatCard
          icon={AlertCircle}
          label="Tagihan Belum Lunas"
          value={summary?.tagihan_belum_lunas || 0}
          sub="Bulan ini"
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          icon={Wallet}
          label="Saldo Bulan Ini"
          value={formatRupiah(summary?.saldo_bulan_ini || 0)}
          sub={`Pemasukan ${formatRupiah(summary?.pemasukan_bulan_ini || 0)}`}
          color={summary?.saldo_bulan_ini >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Area Chart */}
        <div className="card xl:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-surface-900">Arus Kas {tahun}</h3>
              <p className="text-sm text-surface-400 mt-0.5">Pemasukan & pengeluaran per bulan</p>
            </div>
            <span className="badge-info">{tahun}</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPemasukan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0c8ee7" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#0c8ee7" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPengeluaran" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="bulanLabel" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8}
                formatter={(v) => <span className="text-xs text-surface-500 capitalize">{v}</span>} />
              <Area type="monotone" dataKey="pemasukan" name="pemasukan"
                stroke="#0c8ee7" strokeWidth={2} fill="url(#colorPemasukan)" dot={false} activeDot={{ r: 4 }} />
              <Area type="monotone" dataKey="pengeluaran" name="pengeluaran"
                stroke="#f59e0b" strokeWidth={2} fill="url(#colorPengeluaran)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Summary Card */}
        <div className="card flex flex-col">
          <div className="mb-6">
            <h3 className="font-bold text-surface-900">Ringkasan Bulan Ini</h3>
            <p className="text-sm text-surface-400 mt-0.5">
              {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-emerald-600 font-medium">Total Pemasukan</p>
                <p className="text-lg font-bold text-emerald-700">
                  {formatRupiah(summary?.pemasukan_bulan_ini || 0)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-amber-600 font-medium">Total Pengeluaran</p>
                <p className="text-lg font-bold text-amber-700">
                  {formatRupiah(summary?.pengeluaran_bulan_ini || 0)}
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-3 p-4 rounded-xl border ${
              summary?.saldo_bulan_ini >= 0
                ? 'bg-blue-50 border-blue-100'
                : 'bg-red-50 border-red-100'
            }`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                summary?.saldo_bulan_ini >= 0 ? 'bg-blue-100' : 'bg-red-100'
              }`}>
                <Wallet className={`w-5 h-5 ${
                  summary?.saldo_bulan_ini >= 0 ? 'text-blue-600' : 'text-red-600'
                }`} />
              </div>
              <div>
                <p className={`text-xs font-medium ${
                  summary?.saldo_bulan_ini >= 0 ? 'text-blue-600' : 'text-red-600'
                }`}>Saldo Bersih</p>
                <p className={`text-lg font-bold ${
                  summary?.saldo_bulan_ini >= 0 ? 'text-blue-700' : 'text-red-700'
                }`}>
                  {formatRupiah(summary?.saldo_bulan_ini || 0)}
                </p>
              </div>
            </div>
          </div>

          {/* Hunian Progress */}
          <div className="mt-4 pt-4 border-t border-surface-100">
            <div className="flex justify-between text-xs text-surface-500 mb-2">
              <span className="font-medium">Tingkat Hunian</span>
              <span className="font-bold text-surface-700">
                {summary?.total_rumah
                  ? Math.round((summary.rumah_dihuni / summary.total_rumah) * 100)
                  : 0}%
              </span>
            </div>
            <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-700"
                style={{
                  width: `${summary?.total_rumah
                    ? Math.round((summary.rumah_dihuni / summary.total_rumah) * 100)
                    : 0}%`
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-surface-400 mt-1.5">
              <span>{summary?.rumah_dihuni} dihuni</span>
              <span>{summary?.rumah_kosong} kosong</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bar Chart - Saldo */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-surface-900">Saldo Per Bulan</h3>
            <p className="text-sm text-surface-400 mt-0.5">Selisih pemasukan dan pengeluaran</p>
          </div>
          <span className="badge-info">{tahun}</span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="bulanLabel" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
              tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="saldo" name="saldo" radius={[6, 6, 0, 0]}
              fill="#0c8ee7"
              label={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}