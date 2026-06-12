<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('penghuni_rumah', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rumah_id')->constrained('rumah')->cascadeOnDelete();
            $table->foreignId('penghuni_id')->constrained('penghuni')->cascadeOnDelete();
            $table->date('tanggal_mulai');
            $table->date('tanggal_selesai')->nullable()->comment('NULL jika masih aktif');
            $table->boolean('is_aktif')->default(true);
            $table->timestamps();

            $table->index(['rumah_id', 'is_aktif']);
            $table->index(['penghuni_id', 'is_aktif']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('penghuni_rumah');
    }
};