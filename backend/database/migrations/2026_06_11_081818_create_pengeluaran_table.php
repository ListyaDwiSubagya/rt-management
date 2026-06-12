<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengeluaran', function (Blueprint $table) {
            $table->id();
            $table->string('kategori', 100)->comment('Gaji satpam, token listrik, perbaikan jalan, dll');
            $table->text('deskripsi')->nullable();
            $table->decimal('jumlah', 10, 2);
            $table->date('tanggal');
            $table->tinyInteger('bulan')->unsigned();
            $table->year('tahun');
            $table->timestamps();

            $table->index(['bulan', 'tahun']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengeluaran');
    }
};