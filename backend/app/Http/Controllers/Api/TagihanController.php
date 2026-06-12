<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tagihan;
use App\Models\Rumah;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TagihanController extends Controller
{
    public function index(Request $request)
    {
        $query = Tagihan::with(['rumah', 'penghuni', 'pembayaran']);

        if ($request->bulan) $query->where('bulan', $request->bulan);
        if ($request->tahun) $query->where('tahun', $request->tahun);
        if ($request->status) $query->where('status', $request->status);
        if ($request->rumah_id) $query->where('rumah_id', $request->rumah_id);

        return response()->json($query->orderByDesc('tahun')->orderByDesc('bulan')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'rumah_id'    => 'required|exists:rumah,id',
            'penghuni_id' => 'required|exists:penghuni,id',
            'jenis_iuran' => 'required|in:satpam,kebersihan',
            'bulan'       => 'required|integer|min:1|max:12',
            'tahun'       => 'required|integer|min:2000',
            'jumlah'      => 'required|numeric|min:0',
            'jatuh_tempo' => 'nullable|date',
        ]);

        $tagihan = Tagihan::create($validated);

        return response()->json([
            'message' => 'Tagihan berhasil dibuat.',
            'tagihan' => $tagihan->load(['rumah', 'penghuni']),
        ], 201);
    }

    public function show(Tagihan $tagihan)
    {
        return response()->json($tagihan->load(['rumah', 'penghuni', 'pembayaran']));
    }

    public function update(Request $request, Tagihan $tagihan)
    {
        $validated = $request->validate([
            'jumlah'      => 'sometimes|numeric|min:0',
            'jatuh_tempo' => 'nullable|date',
            'status'      => 'sometimes|in:belum_lunas,lunas',
        ]);

        $tagihan->update($validated);

        return response()->json([
            'message' => 'Tagihan berhasil diperbarui.',
            'tagihan' => $tagihan,
        ]);
    }

    public function destroy(Tagihan $tagihan)
    {
        $tagihan->delete();

        return response()->json(['message' => 'Tagihan berhasil dihapus.']);
    }

    // Generate tagihan bulanan otomatis untuk semua rumah yang dihuni
    public function generateBulanan(Request $request)
    {
        $request->validate([
            'bulan' => 'required|integer|min:1|max:12',
            'tahun' => 'required|integer|min:2000',
        ]);

        $bulan = $request->bulan;
        $tahun = $request->tahun;

        $rumahDihuni = Rumah::where('status', 'dihuni')
            ->with(['penghuniRumah' => fn($q) => $q->where('is_aktif', true)])
            ->get();

        $generated = 0;
        $skipped   = 0;

        DB::transaction(function () use ($rumahDihuni, $bulan, $tahun, &$generated, &$skipped) {
            foreach ($rumahDihuni as $rumah) {
                $penghuniAktif = $rumah->penghuniRumah->first();
                if (!$penghuniAktif) continue;

                foreach (['satpam' => 100000, 'kebersihan' => 15000] as $jenis => $jumlah) {
                    $exists = Tagihan::where([
                        'rumah_id'    => $rumah->id,
                        'penghuni_id' => $penghuniAktif->penghuni_id,
                        'jenis_iuran' => $jenis,
                        'bulan'       => $bulan,
                        'tahun'       => $tahun,
                    ])->exists();

                    if (!$exists) {
                        Tagihan::create([
                            'rumah_id'    => $rumah->id,
                            'penghuni_id' => $penghuniAktif->penghuni_id,
                            'jenis_iuran' => $jenis,
                            'bulan'       => $bulan,
                            'tahun'       => $tahun,
                            'jumlah'      => $jumlah,
                            'jatuh_tempo' => now()->setMonth($bulan)->setYear($tahun)->endOfMonth()->toDateString(),
                            'status'      => 'belum_lunas',
                        ]);
                        $generated++;
                    } else {
                        $skipped++;
                    }
                }
            }
        });

        return response()->json([
            'message'   => "Generate tagihan selesai.",
            'generated' => $generated,
            'skipped'   => $skipped,
        ]);
    }
}