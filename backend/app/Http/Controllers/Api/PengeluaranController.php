<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pengeluaran;
use Illuminate\Http\Request;

class PengeluaranController extends Controller
{
    public function index(Request $request)
    {
        $query = Pengeluaran::query();

        if ($request->bulan) $query->where('bulan', $request->bulan);
        if ($request->tahun) $query->where('tahun', $request->tahun);

        return response()->json($query->orderByDesc('tanggal')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kategori'  => 'required|string|max:100',
            'deskripsi' => 'nullable|string',
            'jumlah'    => 'required|numeric|min:0',
            'tanggal'   => 'required|date',
        ]);

        $validated['bulan'] = date('n', strtotime($validated['tanggal']));
        $validated['tahun'] = date('Y', strtotime($validated['tanggal']));

        $pengeluaran = Pengeluaran::create($validated);

        return response()->json([
            'message'     => 'Pengeluaran berhasil ditambahkan.',
            'pengeluaran' => $pengeluaran,
        ], 201);
    }

    public function show(Pengeluaran $pengeluaran)
    {
        return response()->json($pengeluaran);
    }

    public function update(Request $request, Pengeluaran $pengeluaran)
    {
        $validated = $request->validate([
            'kategori'  => 'sometimes|string|max:100',
            'deskripsi' => 'nullable|string',
            'jumlah'    => 'sometimes|numeric|min:0',
            'tanggal'   => 'sometimes|date',
        ]);

        if (isset($validated['tanggal'])) {
            $validated['bulan'] = date('n', strtotime($validated['tanggal']));
            $validated['tahun'] = date('Y', strtotime($validated['tanggal']));
        }

        $pengeluaran->update($validated);

        return response()->json([
            'message'     => 'Pengeluaran berhasil diperbarui.',
            'pengeluaran' => $pengeluaran,
        ]);
    }

    public function destroy(Pengeluaran $pengeluaran)
    {
        $pengeluaran->delete();

        return response()->json(['message' => 'Pengeluaran berhasil dihapus.']);
    }
}