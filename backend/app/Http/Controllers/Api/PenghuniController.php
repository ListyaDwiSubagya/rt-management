<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Penghuni;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PenghuniController extends Controller
{
    public function index()
    {
        $penghuni = Penghuni::with([
            'penghuniRumah' => fn($q) => $q->where('is_aktif', true)->with('rumah')
        ])->latest()->get();

        return response()->json($penghuni);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_lengkap'  => 'required|string|max:100',
            'foto_ktp'      => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'status'        => 'required|in:tetap,kontrak',
            'nomor_telepon' => 'nullable|string|max:20',
            'sudah_menikah' => 'required|boolean',
        ]);

        if ($request->hasFile('foto_ktp')) {
            $validated['foto_ktp'] = $request->file('foto_ktp')->store('ktp', 'public');
        }

        $penghuni = Penghuni::create($validated);

        return response()->json([
            'message'  => 'Penghuni berhasil ditambahkan.',
            'penghuni' => $penghuni,
        ], 201);
    }

    public function show(Penghuni $penghuni)
    {
        $penghuni->load([
            'penghuniRumah.rumah',
            'tagihan.pembayaran',
        ]);

        return response()->json($penghuni);
    }

    public function update(Request $request, Penghuni $penghuni)
    {
        $validated = $request->validate([
            'nama_lengkap'  => 'sometimes|string|max:100',
            'foto_ktp'      => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'status'        => 'sometimes|in:tetap,kontrak',
            'nomor_telepon' => 'nullable|string|max:20',
            'sudah_menikah' => 'sometimes|boolean',
        ]);

        if ($request->hasFile('foto_ktp')) {
            // Hapus foto lama
            if ($penghuni->foto_ktp) {
                Storage::disk('public')->delete($penghuni->foto_ktp);
            }
            $validated['foto_ktp'] = $request->file('foto_ktp')->store('ktp', 'public');
        }

        $penghuni->update($validated);

        return response()->json([
            'message'  => 'Penghuni berhasil diperbarui.',
            'penghuni' => $penghuni,
        ]);
    }

    public function destroy(Penghuni $penghuni)
    {
        if ($penghuni->foto_ktp) {
            Storage::disk('public')->delete($penghuni->foto_ktp);
        }

        $penghuni->delete();

        return response()->json(['message' => 'Penghuni berhasil dihapus.']);
    }
}