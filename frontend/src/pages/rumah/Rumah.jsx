import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import {
  Plus, Search, Pencil, Trash2, Home, User,
  MapPin, History, X, UserPlus, LogOut, Calendar
} from 'lucide-react';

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

export default function Rumah() {
  const qc = useQueryClient();
  const [search, setSearch]           = useState('');
  const [modalAdd, setModalAdd]       = useState(false);
  const [modalEdit, setModalEdit]     = useState(null);
  const [modalDetail, setModalDetail] = useState(null);
  const [modalAssign, setModalAssign] = useState(null);
  const [deleteId, setDeleteId]       = useState(null);
  const [formRumah, setFormRumah]     = useState({ nomor_rumah: '', alamat: '' });
  const [formAssign, setFormAssign]   = useState({ penghuni_id: '', tanggal_mulai: '' });
  const [formKeluar, setFormKeluar]   = useState({ tanggal_selesai: '' });
  const [modalKeluar, setModalKeluar] = useState(null);

  const { data: rumah = [], isLoading } = useQuery({
    queryKey: ['rumah'],
    queryFn: () => api.get('/rumah').then(r => r.data),
  });

  const { data: penghuni = [] } = useQuery({
    queryKey: ['penghuni'],
    queryFn: () => api.get('/penghuni').then(r => r.data),
  });

  const addMutation = useMutation({
    mutationFn: (data) => api.post('/rumah', data),
    onSuccess: () => { qc.invalidateQueries(['rumah']); setModalAdd(false); setFormRumah({ nomor_rumah: '', alamat: '' }); },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/rumah/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['rumah']); setModalEdit(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/rumah/${id}`),
    onSuccess: () => { qc.invalidateQueries(['rumah']); setDeleteId(null); },
  });

  const assignMutation = useMutation({
    mutationFn: ({ id, data }) => api.post(`/rumah/${id}/penghuni`, data),
    onSuccess: () => { qc.invalidateQueries(['rumah']); setModalAssign(null); setFormAssign({ penghuni_id: '', tanggal_mulai: '' }); },
  });

  const keluarMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/rumah/${id}/penghuni/keluar`, data),
    onSuccess: () => { qc.invalidateQueries(['rumah']); setModalKeluar(null); },
  });

  const { data: detailRumah } = useQuery({
    queryKey: ['rumah-detail', modalDetail?.id],
    queryFn: () => api.get(`/rumah/${modalDetail.id}`).then(r => r.data),
    enabled: !!modalDetail,
  });

  const filtered = rumah.filter(r =>
    r.nomor_rumah.toLowerCase().includes(search.toLowerCase()) ||
    r.alamat?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input className="input pl-10" placeholder="Cari nomor atau alamat rumah..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setModalAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Tambah Rumah
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Rumah', value: rumah.length, color: 'bg-blue-50 text-blue-700', border: 'border-blue-100' },
          { label: 'Dihuni', value: rumah.filter(r => r.status === 'dihuni').length, color: 'bg-emerald-50 text-emerald-700', border: 'border-emerald-100' },
          { label: 'Kosong', value: rumah.filter(r => r.status === 'tidak_dihuni').length, color: 'bg-amber-50 text-amber-700', border: 'border-amber-100' },
        ].map(s => (
          <div key={s.label} className={`card p-4 border ${s.border}`}>
            <p className="text-xs text-surface-500 font-medium">{s.label}</p>
            <p className={`text-2xl font-bold mt-0.5 ${s.color.split(' ')[1]}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Grid Rumah */}
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-7 h-7 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center h-40 text-surface-400">
          <Home className="w-10 h-10 mb-2 opacity-30" />
          <p className="text-sm">Belum ada data rumah</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((r) => {
            const penghuniAktif = r.penghuni_rumah?.find(p => p.is_aktif);
            const isDihuni = r.status === 'dihuni';
            return (
              <div key={r.id} className="card p-0 overflow-hidden hover:shadow-soft transition-all duration-200 group">
                {/* Header Card */}
                <div className={`px-5 pt-5 pb-4 ${isDihuni ? 'bg-gradient-to-br from-primary-50 to-blue-50' : 'bg-surface-50'}`}>
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDihuni ? 'bg-primary-500 shadow-glow' : 'bg-surface-200'}`}>
                      <Home className={`w-5 h-5 ${isDihuni ? 'text-white' : 'text-surface-400'}`} />
                    </div>
                    <span className={isDihuni ? 'badge-success' : 'badge-warning'}>
                      {isDihuni ? 'Dihuni' : 'Kosong'}
                    </span>
                  </div>
                  <h4 className="text-xl font-bold text-surface-900 mt-3">No. {r.nomor_rumah}</h4>
                  {r.alamat && (
                    <div className="flex items-center gap-1.5 mt-1">
                      <MapPin className="w-3 h-3 text-surface-400 flex-shrink-0" />
                      <p className="text-xs text-surface-500 truncate">{r.alamat}</p>
                    </div>
                  )}
                </div>

                {/* Penghuni Info */}
                <div className="px-5 py-3 border-t border-surface-100">
                  {penghuniAktif ? (
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-[10px] font-bold">
                          {penghuniAktif.penghuni?.nama_lengkap?.charAt(0)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-surface-800 truncate">
                          {penghuniAktif.penghuni?.nama_lengkap}
                        </p>
                        <p className="text-xs text-surface-400">Penghuni aktif</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-surface-400">
                      <User className="w-4 h-4" />
                      <p className="text-sm">Tidak ada penghuni</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="px-5 py-3 border-t border-surface-100 flex items-center gap-1.5">
                  <button onClick={() => setModalDetail(r)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-surface-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                    <History className="w-3.5 h-3.5" /> Histori
                  </button>
                  {isDihuni ? (
                    <button onClick={() => { setModalKeluar(r); setFormKeluar({ tanggal_selesai: new Date().toISOString().split('T')[0] }); }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                      <LogOut className="w-3.5 h-3.5" /> Keluar
                    </button>
                  ) : (
                    <button onClick={() => setModalAssign(r)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                      <UserPlus className="w-3.5 h-3.5" /> Assign
                    </button>
                  )}
                  <button onClick={() => { setModalEdit(r); setFormRumah({ nomor_rumah: r.nomor_rumah, alamat: r.alamat || '' }); }}
                    className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-amber-50 text-surface-400 hover:text-amber-600 transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeleteId(r.id)}
                    className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-600 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah Rumah */}
      <Modal open={modalAdd} onClose={() => setModalAdd(false)} title="Tambah Rumah Baru">
        <form onSubmit={e => { e.preventDefault(); addMutation.mutate(formRumah); }} className="space-y-4">
          <div>
            <label className="label">Nomor Rumah</label>
            <input className="input" value={formRumah.nomor_rumah} required placeholder="Contoh: A1, B2, 01"
              onChange={e => setFormRumah(p => ({ ...p, nomor_rumah: e.target.value }))} />
          </div>
          <div>
            <label className="label">Alamat</label>
            <textarea className="input resize-none" rows={3} value={formRumah.alamat} placeholder="Alamat lengkap rumah"
              onChange={e => setFormRumah(p => ({ ...p, alamat: e.target.value }))} />
          </div>
          <button type="submit" disabled={addMutation.isPending} className="btn-primary w-full justify-center">
            {addMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Tambah Rumah'}
          </button>
        </form>
      </Modal>

      {/* Modal Edit Rumah */}
      <Modal open={!!modalEdit} onClose={() => setModalEdit(null)} title="Edit Rumah">
        <form onSubmit={e => { e.preventDefault(); editMutation.mutate({ id: modalEdit.id, data: formRumah }); }} className="space-y-4">
          <div>
            <label className="label">Nomor Rumah</label>
            <input className="input" value={formRumah.nomor_rumah} required
              onChange={e => setFormRumah(p => ({ ...p, nomor_rumah: e.target.value }))} />
          </div>
          <div>
            <label className="label">Alamat</label>
            <textarea className="input resize-none" rows={3} value={formRumah.alamat}
              onChange={e => setFormRumah(p => ({ ...p, alamat: e.target.value }))} />
          </div>
          <button type="submit" disabled={editMutation.isPending} className="btn-primary w-full justify-center">
            {editMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Simpan Perubahan'}
          </button>
        </form>
      </Modal>

      {/* Modal Assign Penghuni */}
      <Modal open={!!modalAssign} onClose={() => setModalAssign(null)} title={`Assign Penghuni — Rumah No. ${modalAssign?.nomor_rumah}`}>
        <form onSubmit={e => { e.preventDefault(); assignMutation.mutate({ id: modalAssign.id, data: formAssign }); }} className="space-y-4">
          <div>
            <label className="label">Pilih Penghuni</label>
            <select className="input" value={formAssign.penghuni_id} required
              onChange={e => setFormAssign(p => ({ ...p, penghuni_id: e.target.value }))}>
              <option value="">-- Pilih Penghuni --</option>
              {penghuni.map(p => (
                <option key={p.id} value={p.id}>{p.nama_lengkap} ({p.status})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Tanggal Mulai</label>
            <input type="date" className="input" value={formAssign.tanggal_mulai} required
              onChange={e => setFormAssign(p => ({ ...p, tanggal_mulai: e.target.value }))} />
          </div>
          <button type="submit" disabled={assignMutation.isPending} className="btn-primary w-full justify-center">
            {assignMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Assign Penghuni'}
          </button>
        </form>
      </Modal>

      {/* Modal Penghuni Keluar */}
      <Modal open={!!modalKeluar} onClose={() => setModalKeluar(null)} title={`Penghuni Keluar — Rumah No. ${modalKeluar?.nomor_rumah}`}>
        <form onSubmit={e => { e.preventDefault(); keluarMutation.mutate({ id: modalKeluar.id, data: formKeluar }); }} className="space-y-4">
          <div>
            <label className="label">Tanggal Keluar</label>
            <input type="date" className="input" value={formKeluar.tanggal_selesai} required
              onChange={e => setFormKeluar({ tanggal_selesai: e.target.value })} />
          </div>
          <button type="submit" disabled={keluarMutation.isPending} className="btn-danger w-full justify-center">
            {keluarMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Konfirmasi Keluar'}
          </button>
        </form>
      </Modal>

      {/* Modal Histori */}
      <Modal open={!!modalDetail} onClose={() => setModalDetail(null)} title={`Histori Rumah No. ${modalDetail?.nomor_rumah}`}>
        {detailRumah ? (
          <div className="space-y-3">
            {detailRumah.penghuni_rumah?.length === 0 ? (
              <p className="text-center text-surface-400 text-sm py-6">Belum ada histori penghuni</p>
            ) : (
              detailRumah.penghuni_rumah?.map((h, i) => (
                <div key={h.id} className={`flex items-start gap-3 p-3.5 rounded-xl border ${h.is_aktif ? 'bg-emerald-50 border-emerald-100' : 'bg-surface-50 border-surface-100'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${h.is_aktif ? 'bg-emerald-500' : 'bg-surface-300'}`}>
                    <span className="text-white text-xs font-bold">{h.penghuni?.nama_lengkap?.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-surface-800">{h.penghuni?.nama_lengkap}</p>
                      {h.is_aktif && <span className="badge-success text-[10px]">Aktif</span>}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 text-surface-400" />
                      <p className="text-xs text-surface-500">
                        {h.tanggal_mulai} — {h.tanggal_selesai || 'Sekarang'}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="flex justify-center py-6">
            <div className="w-6 h-6 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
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
            <h3 className="text-lg font-bold text-surface-900">Hapus Rumah?</h3>
            <p className="text-sm text-surface-500 mt-1 mb-5">Semua data terkait rumah ini akan ikut terhapus.</p>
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