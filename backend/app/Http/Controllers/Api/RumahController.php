<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rumah;
use App\Models\PenghuniRumah;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RumahController extends Controller
{
    public function index()
    {
        $rumah = Rumah::with([
            'penghuniRumah' => fn($q) => $q->where('is_aktif', true)->with('penghuni')
        ])->latest()->get();

        return response()->json($rumah);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nomor_rumah' => 'required|string|max:20|unique:rumah',
            'alamat'      => 'nullable|string',
        ]);

        $rumah = Rumah::create($validated);

        return response()->json([
            'message' => 'Rumah berhasil ditambahkan.',
            'rumah'   => $rumah,
        ], 201);
    }

    public function show(Rumah $rumah)
    {
        $rumah->load([
            'penghuniRumah.penghuni',
            'tagihan' => fn($q) => $q->with('pembayaran')->orderByDesc('tahun')->orderByDesc('bulan'),
        ]);

        return response()->json($rumah);
    }

    public function update(Request $request, Rumah $rumah)
    {
        $validated = $request->validate([
            'nomor_rumah' => 'sometimes|string|max:20|unique:rumah,nomor_rumah,' . $rumah->id,
            'alamat'      => 'nullable|string',
            'status'      => 'sometimes|in:dihuni,tidak_dihuni',
        ]);

        $rumah->update($validated);

        return response()->json([
            'message' => 'Rumah berhasil diperbarui.',
            'rumah'   => $rumah,
        ]);
    }

    public function destroy(Rumah $rumah)
    {
        $rumah->delete();

        return response()->json(['message' => 'Rumah berhasil dihapus.']);
    }

    // Assign penghuni ke rumah
    public function assignPenghuni(Request $request, Rumah $rumah)
    {
        $request->validate([
            'penghuni_id'   => 'required|exists:penghuni,id',
            'tanggal_mulai' => 'required|date',
        ]);

        DB::transaction(function () use ($request, $rumah) {
            // Nonaktifkan penghuni lama jika ada
            PenghuniRumah::where('rumah_id', $rumah->id)
                ->where('is_aktif', true)
                ->update([
                    'is_aktif'        => false,
                    'tanggal_selesai' => $request->tanggal_mulai,
                ]);

            // Tambah penghuni baru
            PenghuniRumah::create([
                'rumah_id'      => $rumah->id,
                'penghuni_id'   => $request->penghuni_id,
                'tanggal_mulai' => $request->tanggal_mulai,
                'is_aktif'      => true,
            ]);

            // Update status rumah
            $rumah->update(['status' => 'dihuni']);
        });

        return response()->json([
            'message' => 'Penghuni berhasil ditetapkan ke rumah.',
            'rumah'   => $rumah->load('penghuniRumah.penghuni'),
        ]);
    }

    // Penghuni keluar dari rumah
    public function penghuniKeluar(Request $request, Rumah $rumah)
    {
        $request->validate([
            'tanggal_selesai' => 'required|date',
        ]);

        DB::transaction(function () use ($request, $rumah) {
            PenghuniRumah::where('rumah_id', $rumah->id)
                ->where('is_aktif', true)
                ->update([
                    'is_aktif'        => false,
                    'tanggal_selesai' => $request->tanggal_selesai,
                ]);

            $rumah->update(['status' => 'tidak_dihuni']);
        });

        return response()->json(['message' => 'Penghuni berhasil dikeluarkan dari rumah.']);
    }
}