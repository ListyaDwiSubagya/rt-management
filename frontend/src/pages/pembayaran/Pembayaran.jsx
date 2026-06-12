import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import { Plus, Search, Trash2, CreditCard, X, Upload, CheckCircle2, Eye } from 'lucide-react';

const formatRupiah = (v) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

const BULAN_NAMA = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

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

export default function Pembayaran() {
  const qc = useQueryClient();
  const [search, setSearch]     = useState('');
  const [modalAdd, setModalAdd] = useState(false);
  const [modalBukti, setModalBukti] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({
    tagihan_id: '', tanggal_bayar: new Date().toISOString().split('T')[0],
    jumlah_bayar: '', keterangan: '', bukti_pembayaran: null,
  });

  const { data: pembayaran = [], isLoading } = useQuery({
    queryKey: ['pembayaran'],
    queryFn: () => api.get('/pembayaran').then(r => r.data),
  });

  const { data: tagihan = [] } = useQuery({
    queryKey: ['tagihan-belum-lunas'],
    queryFn: () => api.get('/tagihan', { params: { status: 'belum_lunas' } }).then(r => r.data),
  });

  const addMutation = useMutation({
    mutationFn: (fd) => api.post('/pembayaran', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => {
      qc.invalidateQueries(['pembayaran']);
      qc.invalidateQueries(['tagihan']);
      qc.invalidateQueries(['tagihan-belum-lunas']);
      qc.invalidateQueries(['dashboard']);
      setModalAdd(false);
      setForm({ tagihan_id: '', tanggal_bayar: new Date().toISOString().split('T')[0], jumlah_bayar: '', keterangan: '', bukti_pembayaran: null });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/pembayaran/${id}`),
    onSuccess: () => {
      qc.invalidateQueries(['pembayaran']);
      qc.invalidateQueries(['tagihan']);
      qc.invalidateQueries(['dashboard']);
      setDeleteId(null);
    },
  });

  const handleTagihanChange = (id) => {
    const t = tagihan.find(t => t.id == id);
    setForm(p => ({ ...p, tagihan_id: id, jumlah_bayar: t?.jumlah || '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v !== null && v !== '') fd.append(k, v); });
    addMutation.mutate(fd);
  };

  const filtered = pembayaran.filter(p =>
    p.tagihan?.rumah?.nomor_rumah?.toLowerCase().includes(search.toLowerCase()) ||
    p.tagihan?.penghuni?.nama_lengkap?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input className="input pl-10" placeholder="Cari nomor rumah atau penghuni..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setModalAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Catat Pembayaran
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4 border border-emerald-100">
          <p className="text-xs text-surface-500">Total Pembayaran</p>
          <p className="text-2xl font-bold text-emerald-600 mt-0.5">{filtered.length}</p>
        </div>
        <div className="card p-4 border border-blue-100">
          <p className="text-xs text-surface-500">Total Nominal</p>
          <p className="text-lg font-bold text-blue-600 mt-0.5">
            {formatRupiah(filtered.reduce((a, b) => a + parseFloat(b.jumlah_bayar || 0), 0))}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
          <h3 className="font-bold text-surface-900">Riwayat Pembayaran</h3>
          <span className="badge-info">{filtered.length} data</span>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-7 h-7 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-surface-400">
            <CreditCard className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">Belum ada riwayat pembayaran</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-100">
                  {['No', 'Rumah', 'Penghuni', 'Jenis Iuran', 'Periode', 'Jumlah Bayar', 'Tanggal Bayar', 'Bukti', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-50">
                {filtered.map((p, i) => (
                  <tr key={p.id} className="hover:bg-surface-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-surface-400">{i + 1}</td>
                    <td className="px-4 py-3 text-sm font-bold text-surface-800">No. {p.tagihan?.rumah?.nomor_rumah}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                          <span className="text-white text-[9px] font-bold">{p.tagihan?.penghuni?.nama_lengkap?.charAt(0)}</span>
                        </div>
                        <span className="text-sm text-surface-700">{p.tagihan?.penghuni?.nama_lengkap}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={p.tagihan?.jenis_iuran === 'satpam' ? 'badge-info' : 'badge-success'}>
                        {p.tagihan?.jenis_iuran === 'satpam' ? '🛡️ Satpam' : '🧹 Kebersihan'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-600">
                      {BULAN_NAMA[p.tagihan?.bulan]} {p.tagihan?.tahun}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-emerald-600">
                      {formatRupiah(p.jumlah_bayar)}
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-500">{p.tanggal_bayar}</td>
                    <td className="px-4 py-3">
                      {p.bukti_pembayaran ? (
                        <button onClick={() => setModalBukti(p)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700">
                          <Eye className="w-3.5 h-3.5" /> Lihat
                        </button>
                      ) : <span className="text-xs text-surface-400">-</span>}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setDeleteId(p.id)}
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

      {/* Modal Catat Pembayaran */}
      <Modal open={modalAdd} onClose={() => setModalAdd(false)} title="Catat Pembayaran Iuran">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Pilih Tagihan (Belum Lunas)</label>
            <select className="input" value={form.tagihan_id} required onChange={e => handleTagihanChange(e.target.value)}>
              <option value="">-- Pilih Tagihan --</option>
              {tagihan.map(t => (
                <option key={t.id} value={t.id}>
                  No.{t.rumah?.nomor_rumah} — {t.penghuni?.nama_lengkap} — {t.jenis_iuran} {BULAN_NAMA[t.bulan]} {t.tahun}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Tanggal Bayar</label>
              <input type="date" className="input" value={form.tanggal_bayar} required
                onChange={e => setForm(p => ({ ...p, tanggal_bayar: e.target.value }))} />
            </div>
            <div>
              <label className="label">Jumlah Bayar</label>
              <input type="number" className="input" value={form.jumlah_bayar} required
                onChange={e => setForm(p => ({ ...p, jumlah_bayar: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Bukti Pembayaran (Opsional)</label>
            <label className="flex items-center gap-3 px-4 py-3 border-2 border-dashed border-surface-200 rounded-xl cursor-pointer hover:border-primary-300 hover:bg-primary-50/50 transition-all">
              <Upload className="w-5 h-5 text-surface-400" />
              <span className="text-sm text-surface-500">
                {form.bukti_pembayaran ? form.bukti_pembayaran.name : 'Upload bukti pembayaran'}
              </span>
              <input type="file" className="hidden" accept="image/*"
                onChange={e => setForm(p => ({ ...p, bukti_pembayaran: e.target.files[0] }))} />
            </label>
          </div>
          <div>
            <label className="label">Keterangan (Opsional)</label>
            <textarea className="input resize-none" rows={2} value={form.keterangan} placeholder="Catatan pembayaran..."
              onChange={e => setForm(p => ({ ...p, keterangan: e.target.value }))} />
          </div>
          <button type="submit" disabled={addMutation.isPending} className="btn-primary w-full justify-center">
            {addMutation.isPending
              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <><CheckCircle2 className="w-4 h-4" /> Simpan Pembayaran</>}
          </button>
        </form>
      </Modal>

      {/* Modal Bukti */}
      <Modal open={!!modalBukti} onClose={() => setModalBukti(null)} title="Bukti Pembayaran">
        {modalBukti?.bukti_pembayaran && (
          <img src={`http://127.0.0.1:8000/storage/${modalBukti.bukti_pembayaran}`}
            alt="Bukti" className="w-full rounded-xl object-contain max-h-96" />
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
            <h3 className="text-lg font-bold text-surface-900">Hapus Pembayaran?</h3>
            <p className="text-sm text-surface-500 mt-1 mb-5">Status tagihan akan dikembalikan ke belum lunas.</p>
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