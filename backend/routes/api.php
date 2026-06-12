<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PenghuniController;
use App\Http\Controllers\Api\RumahController;
use App\Http\Controllers\Api\TagihanController;
use App\Http\Controllers\Api\PembayaranController;
use App\Http\Controllers\Api\PengeluaranController;
use App\Http\Controllers\Api\DashboardController;

// Auth
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Master data
    Route::apiResource('penghuni', PenghuniController::class);
    Route::apiResource('rumah', RumahController::class);

    // Rumah - histori & penghuni
    Route::post('rumah/{rumah}/penghuni', [RumahController::class, 'assignPenghuni']);
    Route::put('rumah/{rumah}/penghuni/keluar', [RumahController::class, 'penghuniKeluar']);

    // Tagihan & pembayaran
    Route::apiResource('tagihan', TagihanController::class);
    Route::post('tagihan/generate-bulanan', [TagihanController::class, 'generateBulanan']);
    Route::apiResource('pembayaran', PembayaranController::class);

    // Pengeluaran
    Route::apiResource('pengeluaran', PengeluaranController::class);

    // Dashboard & laporan
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/laporan/bulanan', [DashboardController::class, 'laporanBulanan']);
    Route::get('/laporan/tahunan', [DashboardController::class, 'laporanTahunan']);
});