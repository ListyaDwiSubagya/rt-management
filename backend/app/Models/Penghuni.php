<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Penghuni extends Model
{
    protected $table = 'penghuni';

    protected $fillable = [
        'nama_lengkap',
        'foto_ktp',
        'status',
        'nomor_telepon',
        'sudah_menikah',
    ];

    protected $casts = [
        'sudah_menikah' => 'boolean',
    ];

    public function penghuniRumah()
    {
        return $this->hasMany(PenghuniRumah::class);
    }

    public function rumahAktif()
    {
        return $this->hasOneThrough(
            Rumah::class,
            PenghuniRumah::class,
            'penghuni_id',
            'id',
            'id',
            'rumah_id'
        )->where('penghuni_rumah.is_aktif', true);
    }

    public function tagihan()
    {
        return $this->hasMany(Tagihan::class);
    }
}