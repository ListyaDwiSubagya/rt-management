<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pembayaran;
use App\Models\Tagihan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PembayaranController extends Controller
{
    public function index()
    {
        $pembayaran = Pembayaran::with([
            'tagihan.rumah',
            'tagihan.penghuni',
        ])->latest()->get();

        return response()->json($pembayaran);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'tagihan_id'       => 'required|exists:tagihan,id',
            'tanggal_bayar'    => 'required|date',
            'jumlah_bayar'     => 'required|numeric|min:0',
            'bukti_pembayaran' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'keterangan'       => 'nullable|string',
        ]);

        // Cek tagihan sudah lunas
        $tagihan = Tagihan::findOrFail($validated['tagihan_id']);
        if ($tagihan->status === 'lunas') {
            return response()->json(['message' => 'Tagihan ini sudah lunas.'], 422);
        }

        if ($request->hasFile('bukti_pembayaran')) {
            $validated['bukti_pembayaran'] = $request->file('bukti_pembayaran')
                ->store('bukti_pembayaran', 'public');
        }

        DB::transaction(function () use ($validated, $tagihan) {
            Pembayaran::create($validated);
            $tagihan->update(['status' => 'lunas']);
        });

        return response()->json([
            'message' => 'Pembayaran berhasil dicatat.',
        ], 201);
    }

    public function show(Pembayaran $pembayaran)
    {
        return response()->json($pembayaran->load(['tagihan.rumah', 'tagihan.penghuni']));
    }

    public function update(Request $request, Pembayaran $pembayaran)
    {
        $validated = $request->validate([
            'tanggal_bayar'    => 'sometimes|date',
            'jumlah_bayar'     => 'sometimes|numeric|min:0',
            'bukti_pembayaran' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'keterangan'       => 'nullable|string',
        ]);

        if ($request->hasFile('bukti_pembayaran')) {
            if ($pembayaran->bukti_pembayaran) {
                Storage::disk('public')->delete($pembayaran->bukti_pembayaran);
            }
            $validated['bukti_pembayaran'] = $request->file('bukti_pembayaran')
                ->store('bukti_pembayaran', 'public');
        }

        $pembayaran->update($validated);

        return response()->json([
            'message'    => 'Pembayaran berhasil diperbarui.',
            'pembayaran' => $pembayaran,
        ]);
    }

    public function destroy(Pembayaran $pembayaran)
    {
        DB::transaction(function () use ($pembayaran) {
            if ($pembayaran->bukti_pembayaran) {
                Storage::disk('public')->delete($pembayaran->bukti_pembayaran);
            }
            // Kembalikan status tagihan ke belum_lunas
            $pembayaran->tagihan->update(['status' => 'belum_lunas']);
            $pembayaran->delete();
        });

        return response()->json(['message' => 'Pembayaran berhasil dihapus.']);
    }
}