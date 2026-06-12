<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rumah extends Model
{
    protected $table = 'rumah';

    protected $fillable = [
        'nomor_rumah',
        'alamat',
        'status',
    ];

    public function penghuniRumah()
    {
        return $this->hasMany(PenghuniRumah::class);
    }

    public function penghuniAktif()
    {
        return $this->hasOneThrough(
            Penghuni::class,
            PenghuniRumah::class,
            'rumah_id',
            'id',
            'id',
            'penghuni_id'
        )->where('penghuni_rumah.is_aktif', true);
    }

    public function histori()
    {
        return $this->hasMany(PenghuniRumah::class)->with('penghuni')->orderByDesc('tanggal_mulai');
    }

    public function tagihan()
    {
        return $this->hasMany(Tagihan::class);
    }
}