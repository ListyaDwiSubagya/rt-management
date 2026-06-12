<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pembayaran;
use App\Models\Pengeluaran;
use App\Models\Rumah;
use App\Models\Penghuni;
use App\Models\Tagihan;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        $bulan = now()->month;
        $tahun = now()->year;

        $totalRumah       = Rumah::count();
        $rumahDihuni      = Rumah::where('status', 'dihuni')->count();
        $totalPenghuni    = Penghuni::count();
        $tagihanBelumLunas = Tagihan::where('status', 'belum_lunas')
            ->where('bulan', $bulan)->where('tahun', $tahun)->count();

        $pemasukanBulanIni = Pembayaran::whereMonth('tanggal_bayar', $bulan)
            ->whereYear('tanggal_bayar', $tahun)
            ->sum('jumlah_bayar');

        $pengeluaranBulanIni = Pengeluaran::where('bulan', $bulan)
            ->where('tahun', $tahun)
            ->sum('jumlah');

        return response()->json([
            'total_rumah'          => $totalRumah,
            'rumah_dihuni'         => $rumahDihuni,
            'rumah_kosong'         => $totalRumah - $rumahDihuni,
            'total_penghuni'       => $totalPenghuni,
            'tagihan_belum_lunas'  => $tagihanBelumLunas,
            'pemasukan_bulan_ini'  => $pemasukanBulanIni,
            'pengeluaran_bulan_ini'=> $pengeluaranBulanIni,
            'saldo_bulan_ini'      => $pemasukanBulanIni - $pengeluaranBulanIni,
        ]);
    }

    public function laporanBulanan(Request $request)
    {
        $request->validate([
            'bulan' => 'required|integer|min:1|max:12',
            'tahun' => 'required|integer|min:2000',
        ]);

        $bulan = $request->bulan;
        $tahun = $request->tahun;

        $pemasukan = Pembayaran::with(['tagihan.rumah', 'tagihan.penghuni'])
            ->whereMonth('tanggal_bayar', $bulan)
            ->whereYear('tanggal_bayar', $tahun)
            ->get();

        $pengeluaran = Pengeluaran::where('bulan', $bulan)
            ->where('tahun', $tahun)
            ->get();

        $totalPemasukan  = $pemasukan->sum('jumlah_bayar');
        $totalPengeluaran = $pengeluaran->sum('jumlah');

        return response()->json([
            'bulan'             => $bulan,
            'tahun'             => $tahun,
            'pemasukan'         => $pemasukan,
            'pengeluaran'       => $pengeluaran,
            'total_pemasukan'   => $totalPemasukan,
            'total_pengeluaran' => $totalPengeluaran,
            'saldo'             => $totalPemasukan - $totalPengeluaran,
        ]);
    }

    public function laporanTahunan(Request $request)
    {
        $request->validate([
            'tahun' => 'required|integer|min:2000',
        ]);

        $tahun = $request->tahun;
        $data  = [];

        for ($bulan = 1; $bulan <= 12; $bulan++) {
            $pemasukan = Pembayaran::whereMonth('tanggal_bayar', $bulan)
                ->whereYear('tanggal_bayar', $tahun)
                ->sum('jumlah_bayar');

            $pengeluaran = Pengeluaran::where('bulan', $bulan)
                ->where('tahun', $tahun)
                ->sum('jumlah');

            $data[] = [
                'bulan'       => $bulan,
                'pemasukan'   => (float) $pemasukan,
                'pengeluaran' => (float) $pengeluaran,
                'saldo'       => (float) ($pemasukan - $pengeluaran),
            ];
        }

        return response()->json([
            'tahun' => $tahun,
            'data'  => $data,
        ]);
    }
}