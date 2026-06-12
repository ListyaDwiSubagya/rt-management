<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('penghuni', function (Blueprint $table) {
            $table->id();
            $table->string('nama_lengkap', 100);
            $table->string('foto_ktp', 255)->nullable();
            $table->enum('status', ['tetap', 'kontrak']);
            $table->string('nomor_telepon', 20)->nullable();
            $table->boolean('sudah_menikah')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('penghuni');
    }
};