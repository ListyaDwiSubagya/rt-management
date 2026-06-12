import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import {
  Plus, Search, Trash2, FileText,
  X, Zap, CheckCircle2, Clock, Filter
} from 'lucide-react';

const BULAN_NAMA = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const formatRupiah = (v) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-surface-100">
          <h3 className="text-lg font-bold text-surface-900">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-100 text-surface-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export default function Tagihan() {
  const qc = useQueryClient();
  const now = new Date();
  const [search, setSearch]           = useState('');
  const [filterBulan, setFilterBulan] = useState(now.getMonth() + 1);
  const [filterTahun, setFilterTahun] = useState(now.getFullYear());
  const [filterStatus, setFilterStatus] = useState('');
  const [modalAdd, setModalAdd]       = useState(false);
  const [modalGenerate, setModalGenerate] = useState(false);
  const [deleteId, setDeleteId]       = useState(null);
  const [form, setForm] = useState({
    rumah_id: '', penghuni_id: '', jenis_iuran: 'satpam',
    bulan: now.getMonth() + 1, tahun: now.getFullYear(),
    jumlah: 100000, jatuh_tempo: '',
  });
  const [genForm, setGenForm] = useState({ bulan: now.getMonth() + 1, tahun: now.getFullYear() });

  const { data: tagihan = [], isLoading } = useQuery({
    queryKey: ['tagihan', filterBulan, filterTahun, filterStatus],
    queryFn: () => api.get('/tagihan', {
      params: { bulan: filterBulan, tahun: filterTahun, status: filterStatus || undefined }
    }).then(r => r.data),
  });

  const { data: rumah = [] } = useQuery({
    queryKey: ['rumah'],
    queryFn: () => api.get('/rumah').then(r => r.data),
  });

  const { data: penghuni = [] } = useQuery({
    queryKey: ['penghuni'],
    queryFn: () => api.get('/penghuni').then(r => r.data),
  });

  const addMutation = useMutation({
    mutationFn: (data) => api.post('/tagihan', data),
    onSuccess: () => { qc.invalidateQueries(['tagihan']); setModalAdd(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/tagihan/${id}`),
    onSuccess: () => { qc.invalidateQueries(['tagihan']); setDeleteId(null); },
  });

  const generateMutation = useMutation({
    mutationFn: (data) => api.post('/tagihan/generate-bulanan', data),
    onSuccess: (res) => {
      qc.invalidateQueries(['tagihan']);
      setModalGenerate(false);
      alert(`Berhasil generate ${res.data.generated} tagihan. ${res.data.skipped} dilewati.`);
    },
  });

  const filtered = tagihan.filter(t =>
    t.rumah?.nomor_rumah?.toLowerCase().includes(search.toLowerCase()) ||
    t.penghuni?.nama_lengkap?.toLowerCase().includes(search.toLowerCase())
  );

  const totalLunas = filtered.filter(t => t.status === 'lunas').length;
  const totalBelum = filtered.filter(t => t.status === 'belum_lunas').length;
  const totalNominal = filtered.filter(t => t.status === 'lunas').reduce((a, b) => a + parseFloat(b.jumlah), 0);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input className="input pl-10" placeholder="Cari nomor rumah atau penghuni..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setModalGenerate(true)} className="btn-secondary">
          <Zap className="w-4 h-4" /> Generate Bulanan
        </button>
        <button onClick={() => setModalAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Tambah Tagihan
        </button>
      </div>

      {/* Filter */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <Filter className="w-4 h-4 text-surface-400" />
        <select className="input w-auto" value={filterBulan} onChange={e => setFilterBulan(e.target.value)}>
          {BULAN_NAMA.slice(1).map((b, i) => <option key={i + 1} value={i + 1}>{b}</option>)}
        </select>
        <select className="input w-auto" value={filterTahun} onChange={e => setFilterTahun(e.target.value)}>
          {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select className="input w-auto" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Semua Status</option>
          <option value="lunas">Lunas</option>
          <option value="belum_lunas">Belum Lunas</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 border border-emerald-100">
          <p className="text-xs text-surface-500">Lunas</p>
          <p className="text-2xl font-bold text-emerald-600 mt-0.5">{totalLunas}</p>
        </div>
        <div className="card p-4 border border-amber-100">
          <p className="text-xs text-surface-500">Belum Lunas</p>
          <p className="text-2xl font-bold text-amber-600 mt-0.5">{totalBelum}</p>
        </div>
        <div className="card p-4 border border-blue-100">
          <p className="text-xs text-surface-500">Total Terkumpul</p>
          <p className="text-lg font-bold text-blue-600 mt-0.5">{formatRupiah(totalNominal)}</p>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
          <h3 className="font-bold text-surface-900">
            Tagihan {BULAN_NAMA[filterBulan]} {filterTahun}
          </h3>
          <span className="badge-info">{filtered.length} tagihan</span>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-7 h-7 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-surface-400">
            <FileText className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">Belum ada tagihan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-100">
                  {['No', 'Rumah', 'Penghuni', 'Jenis Iuran', 'Periode', 'Jumlah', 'Jatuh Tempo', 'Status', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-50">
                {filtered.map((t, i) => (
                  <tr key={t.id} className="hover:bg-surface-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-surface-400">{i + 1}</td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-bold text-surface-800">No. {t.rumah?.nomor_rumah}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-[9px] font-bold">{t.penghuni?.nama_lengkap?.charAt(0)}</span>
                        </div>
                        <span className="text-sm text-surface-700">{t.penghuni?.nama_lengkap}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={t.jenis_iuran === 'satpam' ? 'badge-info' : 'badge-success'}>
                        {t.jenis_iuran === 'satpam' ? '🛡️ Satpam' : '🧹 Kebersihan'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-600">
                      {BULAN_NAMA[t.bulan]} {t.tahun}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-surface-800">
                      {formatRupiah(t.jumlah)}
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500">
                      {t.jatuh_tempo || '-'}
                    </td>
                    <td className="px-4 py-3">
                      {t.status === 'lunas'
                        ? <span className="badge-success"><CheckCircle2 className="w-3 h-3" />Lunas</span>
                        : <span className="badge-warning"><Clock className="w-3 h-3" />Belum Lunas</span>}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setDeleteId(t.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah */}
      <Modal open={modalAdd} onClose={() => setModalAdd(false)} title="Tambah Tagihan">
        <form onSubmit={e => { e.preventDefault(); addMutation.mutate(form); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Rumah</label>
              <select className="input" value={form.rumah_id} required onChange={e => setForm(p => ({ ...p, rumah_id: e.target.value }))}>
                <option value="">-- Pilih Rumah --</option>
                {rumah.map(r => <option key={r.id} value={r.id}>No. {r.nomor_rumah}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Penghuni</label>
              <select className="input" value={form.penghuni_id} required onChange={e => setForm(p => ({ ...p, penghuni_id: e.target.value }))}>
                <option value="">-- Pilih Penghuni --</option>
                {penghuni.map(p => <option key={p.id} value={p.id}>{p.nama_lengkap}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Jenis Iuran</label>
              <select className="input" value={form.jenis_iuran}
                onChange={e => setForm(p => ({ ...p, jenis_iuran: e.target.value, jumlah: e.target.value === 'satpam' ? 100000 : 15000 }))}>
                <option value="satpam">Satpam (Rp 100.000)</option>
                <option value="kebersihan">Kebersihan (Rp 15.000)</option>
              </select>
            </div>
            <div>
              <label className="label">Jumlah</label>
              <input type="number" className="input" value={form.jumlah} required
                onChange={e => setForm(p => ({ ...p, jumlah: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Bulan</label>
              <select className="input" value={form.bulan} onChange={e => setForm(p => ({ ...p, bulan: e.target.value }))}>
                {BULAN_NAMA.slice(1).map((b, i) => <option key={i + 1} value={i + 1}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tahun</label>
              <input type="number" className="input" value={form.tahun}
                onChange={e => setForm(p => ({ ...p, tahun: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Jatuh Tempo</label>
            <input type="date" className="input" value={form.jatuh_tempo}
              onChange={e => setForm(p => ({ ...p, jatuh_tempo: e.target.value }))} />
          </div>
          <button type="submit" disabled={addMutation.isPending} className="btn-primary w-full justify-center">
            {addMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Buat Tagihan'}
          </button>
        </form>
      </Modal>

      {/* Modal Generate */}
      <Modal open={modalGenerate} onClose={() => setModalGenerate(false)} title="Generate Tagihan Bulanan">
        <div className="mb-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
          <p className="text-sm text-blue-700">Akan generate tagihan satpam (Rp 100.000) dan kebersihan (Rp 15.000) untuk semua rumah yang sedang dihuni.</p>
        </div>
        <form onSubmit={e => { e.preventDefault(); generateMutation.mutate(genForm); }} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Bulan</label>
              <select className="input" value={genForm.bulan} onChange={e => setGenForm(p => ({ ...p, bulan: e.target.value }))}>
                {BULAN_NAMA.slice(1).map((b, i) => <option key={i + 1} value={i + 1}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tahun</label>
              <input type="number" className="input" value={genForm.tahun}
                onChange={e => setGenForm(p => ({ ...p, tahun: e.target.value }))} />
            </div>
          </div>
          <button type="submit" disabled={generateMutation.isPending} className="btn-primary w-full justify-center">
            {generateMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Zap className="w-4 h-4" /> Generate Sekarang</>}
          </button>
        </form>
      </Modal>

      {/* Confirm Delete */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-surface-900">Hapus Tagihan?</h3>
            <p className="text-sm text-surface-500 mt-1 mb-5">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1 justify-center">Batal</button>
              <button onClick={() => deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending} className="btn-danger flex-1 justify-center">
                {deleteMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}