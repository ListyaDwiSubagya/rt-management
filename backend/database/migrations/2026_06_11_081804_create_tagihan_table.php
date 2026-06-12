<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tagihan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rumah_id')->constrained('rumah')->cascadeOnDelete();
            $table->foreignId('penghuni_id')->constrained('penghuni')->cascadeOnDelete();
            $table->enum('jenis_iuran', ['satpam', 'kebersihan']);
            $table->tinyInteger('bulan')->unsigned()->comment('1-12');
            $table->year('tahun');
            $table->decimal('jumlah', 10, 2);
            $table->date('jatuh_tempo')->nullable();
            $table->enum('status', ['belum_lunas', 'lunas'])->default('belum_lunas');
            $table->timestamps();

            $table->unique(['rumah_id', 'penghuni_id', 'bulan', 'tahun', 'jenis_iuran']);
            $table->index(['rumah_id', 'bulan', 'tahun']);
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tagihan');
    }
};