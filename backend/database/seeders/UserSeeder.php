<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@rt.com'],
            [
                'name'     => 'Admin RT',
                'password' => bcrypt('password123'),
            ]
        );
    }
}