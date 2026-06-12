import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';
import {
  Plus, Search, Pencil, Trash2, User,
  Phone, Heart, BadgeCheck, Clock, X, Upload, Eye
} from 'lucide-react';

const formatStatus = (s) => s === 'tetap'
  ? <span className="badge-success"><BadgeCheck className="w-3 h-3" />Tetap</span>
  : <span className="badge-warning"><Clock className="w-3 h-3" />Kontrak</span>;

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

function PenghuniForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState({
    nama_lengkap: initial?.nama_lengkap || '',
    status: initial?.status || 'tetap',
    nomor_telepon: initial?.nomor_telepon || '',
    sudah_menikah: initial?.sudah_menikah ? '1' : '0',
    foto_ktp: null,
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v !== null) fd.append(k, v); });
    if (initial?.id) fd.append('_method', 'PUT');
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Nama Lengkap</label>
        <input className="input" value={form.nama_lengkap}
          onChange={e => set('nama_lengkap', e.target.value)} required placeholder="Masukkan nama lengkap" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Status Penghuni</label>
          <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
            <option value="tetap">Tetap</option>
            <option value="kontrak">Kontrak</option>
          </select>
        </div>
        <div>
          <label className="label">Status Menikah</label>
          <select className="input" value={form.sudah_menikah} onChange={e => set('sudah_menikah', e.target.value)}>
            <option value="0">Belum Menikah</option>
            <option value="1">Sudah Menikah</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label">Nomor Telepon</label>
        <input className="input" value={form.nomor_telepon}
          onChange={e => set('nomor_telepon', e.target.value)} placeholder="08xxxxxxxxxx" />
      </div>
      <div>
        <label className="label">Foto KTP</label>
        <label className="flex items-center gap-3 px-4 py-3 border-2 border-dashed border-surface-200 rounded-xl cursor-pointer hover:border-primary-300 hover:bg-primary-50/50 transition-all duration-200">
          <Upload className="w-5 h-5 text-surface-400" />
          <span className="text-sm text-surface-500">
            {form.foto_ktp ? form.foto_ktp.name : 'Klik untuk upload foto KTP'}
          </span>
          <input type="file" className="hidden" accept="image/*"
            onChange={e => set('foto_ktp', e.target.files[0])} />
        </label>
        {initial?.foto_ktp && !form.foto_ktp && (
          <p className="text-xs text-surface-400 mt-1">Foto KTP sudah ada, kosongkan jika tidak ingin mengubah</p>
        )}
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
          {loading
            ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : initial ? 'Simpan Perubahan' : 'Tambah Penghuni'}
        </button>
      </div>
    </form>
  );
}

export default function Penghuni() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalAdd, setModalAdd] = useState(false);
  const [modalEdit, setModalEdit] = useState(null);
  const [modalDetail, setModalDetail] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const { data: penghuni = [], isLoading } = useQuery({
    queryKey: ['penghuni'],
    queryFn: () => api.get('/penghuni').then(r => r.data),
  });

  const addMutation = useMutation({
    mutationFn: (fd) => api.post('/penghuni', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => { qc.invalidateQueries(['penghuni']); setModalAdd(false); },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, fd }) => api.post(`/penghuni/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => { qc.invalidateQueries(['penghuni']); setModalEdit(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/penghuni/${id}`),
    onSuccess: () => { qc.invalidateQueries(['penghuni']); setDeleteId(null); },
  });

  const filtered = penghuni.filter(p =>
    p.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
    p.nomor_telepon?.includes(search)
  );

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input className="input pl-10" placeholder="Cari nama atau nomor telepon..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setModalAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Tambah Penghuni
        </button>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-surface-100 flex items-center justify-between">
          <h3 className="font-bold text-surface-900">Daftar Penghuni</h3>
          <span className="badge-info">{filtered.length} data</span>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-7 h-7 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-surface-400">
            <User className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">Belum ada data penghuni</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-100">
                  {['No', 'Nama Lengkap', 'Status', 'Telepon', 'Menikah', 'Rumah', 'Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-50">
                {filtered.map((p, i) => {
                  const rumahAktif = p.penghuni_rumah?.find(r => r.is_aktif);
                  return (
                    <tr key={p.id} className="hover:bg-surface-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-surface-400 w-10">{i + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-xs font-bold">
                              {p.nama_lengkap.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-surface-800">{p.nama_lengkap}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{formatStatus(p.status)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-sm text-surface-600">
                          <Phone className="w-3.5 h-3.5 text-surface-400" />
                          {p.nomor_telepon || '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-sm text-surface-600">
                          <Heart className="w-3.5 h-3.5 text-surface-400" />
                          {p.sudah_menikah ? 'Menikah' : 'Belum'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {rumahAktif ? (
                          <span className="badge-success">No. {rumahAktif.rumah?.nomor_rumah}</span>
                        ) : (
                          <span className="badge-warning">Belum ada</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setModalDetail(p)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 text-surface-400 hover:text-blue-600 transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah */}
      <Modal open={modalAdd} onClose={() => setModalAdd(false)} title="Tambah Penghuni Baru">
        <PenghuniForm onSubmit={(fd) => addMutation.mutate(fd)} loading={addMutation.isPending} />
      </Modal>

      {/* Modal Edit */}
      <Modal open={!!modalEdit} onClose={() => setModalEdit(null)} title="Edit Penghuni">
        {modalEdit && (
          <PenghuniForm initial={modalEdit}
            onSubmit={(fd) => editMutation.mutate({ id: modalEdit.id, fd })}
            loading={editMutation.isPending} />
        )}
      </Modal>

      {/* Modal Detail */}
      <Modal open={!!modalDetail} onClose={() => setModalDetail(null)} title="Detail Penghuni">
        {modalDetail && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                <span className="text-white text-2xl font-bold">{modalDetail.nama_lengkap.charAt(0)}</span>
              </div>
              <div>
                <h4 className="text-lg font-bold text-surface-900">{modalDetail.nama_lengkap}</h4>
                <div className="mt-1">{formatStatus(modalDetail.status)}</div>
              </div>
            </div>
            {modalDetail.foto_ktp && (
              <div>
                <p className="label">Foto KTP</p>
                <img src={`http://127.0.0.1:8000/storage/${modalDetail.foto_ktp}`}
                  alt="KTP" className="w-full rounded-xl border border-surface-200 object-cover max-h-48" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Nomor Telepon', value: modalDetail.nomor_telepon || '-' },
                { label: 'Status Menikah', value: modalDetail.sudah_menikah ? 'Sudah Menikah' : 'Belum Menikah' },
              ].map(({ label, value }) => (
                <div key={label} className="p-3 bg-surface-50 rounded-xl">
                  <p className="text-xs text-surface-400 font-medium">{label}</p>
                  <p className="text-sm font-semibold text-surface-800 mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm Delete */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-surface-900 text-center">Hapus Penghuni?</h3>
            <p className="text-sm text-surface-500 text-center mt-1 mb-5">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1 justify-center">Batal</button>
              <button onClick={() => deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending}
                className="btn-danger flex-1 justify-center">
                {deleteMutation.isPending
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}