import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import {
  Plus, Search, Pencil, Trash2,
  TrendingDown, X, Filter, Tag
} from 'lucide-react';

const BULAN_NAMA = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const formatRupiah = (v) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

const KATEGORI_PRESETS = [
  'Gaji Satpam', 'Token Listrik Pos', 'Perbaikan Jalan',
  'Perbaikan Selokan', 'Kebersihan Lingkungan', 'Lainnya'
];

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

function PengeluaranForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState({
    kategori:  initial?.kategori  || '',
    deskripsi: initial?.deskripsi || '',
    jumlah:    initial?.jumlah    || '',
    tanggal:   initial?.tanggal   || new Date().toISOString().split('T')[0],
  });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div>
        <label className="label">Kategori</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {KATEGORI_PRESETS.map(k => (
            <button key={k} type="button"
              onClick={() => set('kategori', k)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                form.kategori === k
                  ? 'bg-primary-500 text-white border-primary-500'
                  : 'bg-surface-50 text-surface-600 border-surface-200 hover:border-primary-300'
              }`}>
              {k}
            </button>
          ))}
        </div>
        <input className="input" value={form.kategori} required placeholder="Atau ketik kategori lain..."
          onChange={e => set('kategori', e.target.value)} />
      </div>
      <div>
        <label className="label">Deskripsi</label>
        <textarea className="input resize-none" rows={2} value={form.deskripsi} placeholder="Keterangan pengeluaran..."
          onChange={e => set('deskripsi', e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Jumlah (Rp)</label>
          <input type="number" className="input" value={form.jumlah} required placeholder="0"
            onChange={e => set('jumlah', e.target.value)} />
        </div>
        <div>
          <label className="label">Tanggal</label>
          <input type="date" className="input" value={form.tanggal} required
            onChange={e => set('tanggal', e.target.value)} />
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
        {loading
          ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          : initial ? 'Simpan Perubahan' : 'Tambah Pengeluaran'}
      </button>
    </form>
  );
}

export default function Pengeluaran() {
  const qc = useQueryClient();
  const now = new Date();
  const [search, setSearch]           = useState('');
  const [filterBulan, setFilterBulan] = useState(now.getMonth() + 1);
  const [filterTahun, setFilterTahun] = useState(now.getFullYear());
  const [modalAdd, setModalAdd]       = useState(false);
  const [modalEdit, setModalEdit]     = useState(null);
  const [deleteId, setDeleteId]       = useState(null);

  const { data: pengeluaran = [], isLoading } = useQuery({
    queryKey: ['pengeluaran', filterBulan, filterTahun],
    queryFn: () => api.get('/pengeluaran', {
      params: { bulan: filterBulan, tahun: filterTahun }
    }).then(r => r.data),
  });

  const addMutation = useMutation({
    mutationFn: (data) => api.post('/pengeluaran', data),
    onSuccess: () => { qc.invalidateQueries(['pengeluaran']); qc.invalidateQueries(['dashboard']); setModalAdd(false); },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/pengeluaran/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['pengeluaran']); qc.invalidateQueries(['dashboard']); setModalEdit(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/pengeluaran/${id}`),
    onSuccess: () => { qc.invalidateQueries(['pengeluaran']); qc.invalidateQueries(['dashboard']); setDeleteId(null); },
  });

  const filtered = pengeluaran.filter(p =>
    p.kategori.toLowerCase().includes(search.toLowerCase()) ||
    p.deskripsi?.toLowerCase().includes(search.toLowerCase())
  );

  const total = filtered.reduce((a, b) => a + parseFloat(b.jumlah || 0), 0);

  const byKategori = filtered.reduce((acc, p) => {
    acc[p.kategori] = (acc[p.kategori] || 0) + parseFloat(p.jumlah);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input className="input pl-10" placeholder="Cari kategori atau deskripsi..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setModalAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Tambah Pengeluaran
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
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-4 border border-amber-100">
          <p className="text-xs text-surface-500">Total Pengeluaran {BULAN_NAMA[filterBulan]} {filterTahun}</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{formatRupiah(total)}</p>
          <p className="text-xs text-surface-400 mt-0.5">{filtered.length} transaksi</p>
        </div>
        <div className="card p-4 border border-surface-100">
          <p className="text-xs text-surface-500 mb-2">Per Kategori</p>
          <div className="space-y-1.5">
            {Object.entries(byKategori).slice(0, 3).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Tag className="w-3 h-3 text-surface-400" />
                  <span className="text-xs text-surface-600 truncate max-w-[140px]">{k}</span>
                </div>
                <span className="text-xs font-semibold text-surface-800">{formatRupiah(v)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
          <h3 className="font-bold text-surface-900">
            Pengeluaran {BULAN_NAMA[filterBulan]} {filterTahun}
          </h3>
          <span className="badge-info">{filtered.length} data</span>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-7 h-7 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-surface-400">
            <TrendingDown className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">Belum ada pengeluaran bulan ini</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-100">
                  {['No', 'Kategori', 'Deskripsi', 'Tanggal', 'Jumlah', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-50">
                {filtered.map((p, i) => (
                  <tr key={p.id} className="hover:bg-surface-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-surface-400">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center">
                          <Tag className="w-3.5 h-3.5 text-amber-600" />
                        </div>
                        <span className="text-sm font-semibold text-surface-800">{p.kategori}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500 max-w-xs truncate">{p.deskripsi || '-'}</td>
                    <td className="px-4 py-3 text-sm text-surface-500">{p.tanggal}</td>
                    <td className="px-4 py-3 text-sm font-bold text-amber-600">{formatRupiah(p.jumlah)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setModalEdit(p)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-amber-50 text-surface-400 hover:text-amber-600 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(p.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah */}
      <Modal open={modalAdd} onClose={() => setModalAdd(false)} title="Tambah Pengeluaran">
        <PengeluaranForm onSubmit={(data) => addMutation.mutate(data)} loading={addMutation.isPending} />
      </Modal>

      {/* Modal Edit */}
      <Modal open={!!modalEdit} onClose={() => setModalEdit(null)} title="Edit Pengeluaran">
        {modalEdit && (
          <PengeluaranForm initial={modalEdit}
            onSubmit={(data) => editMutation.mutate({ id: modalEdit.id, data })}
            loading={editMutation.isPending} />
        )}
      </Modal>

      {/* Confirm Delete */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-surface-900">Hapus Pengeluaran?</h3>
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