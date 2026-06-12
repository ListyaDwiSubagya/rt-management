<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tagihan extends Model
{
    protected $table = 'tagihan';

    protected $fillable = [
        'rumah_id',
        'penghuni_id',
        'jenis_iuran',
        'bulan',
        'tahun',
        'jumlah',
        'jatuh_tempo',
        'status',
    ];

    protected $casts = [
        'jatuh_tempo' => 'date',
        'jumlah'      => 'decimal:2',
    ];

    public function rumah()
    {
        return $this->belongsTo(Rumah::class);
    }

    public function penghuni()
    {
        return $this->belongsTo(Penghuni::class);
    }

    public function pembayaran()
    {
        return $this->hasOne(Pembayaran::class);
    }
}