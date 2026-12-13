<?php

namespace Database\Seeders;

use App\Models\Division;
use App\Models\OfficeLocation;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 0. Lokasi Kantor Induk & Akun Admin Master
        $headOffice = OfficeLocation::headOffice();

        User::firstOrCreate(
            ['email' => 'master@bukutamu.com'],
            [
                'office_location_id' => null,
                'name' => 'Administrator Master',
                'password' => Hash::make('password'),
                'role' => 'super_admin',
                'is_active' => true,
            ]
        );

        // 1. Admin and Operator Users (Kantor Induk)
        User::firstOrCreate(
            ['email' => 'admin@pln.co.id'],
            [
                'office_location_id' => $headOffice->id,
                'name' => 'Administrator Utama',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'is_active' => true,
            ]
        );

        User::firstOrCreate(
            ['email' => 'operator@bukutamu.com'],
            [
                'office_location_id' => $headOffice->id,
                'name' => 'Resepsionis Lobi',
                'password' => Hash::make('password'),
                'role' => 'operator',
                'is_active' => true,
            ]
        );

        // 2. Divisions Kantor Induk UPT Manado (7 Divisi Resmi)
        $divisions = [
            [
                'division_name' => 'Bagian Pelaksana & Pengadaan',
                'pic_name' => null,
                'room_location' => null,
                'is_active' => true,
            ],
            [
                'division_name' => 'Bagian Konstruksi & Penyaluran',
                'pic_name' => null,
                'room_location' => null,
                'is_active' => true,
            ],
            [
                'division_name' => 'Bagian K3L & Keamanan (Keselamatan, Kesehatan Kerja & Lingkungan)',
                'pic_name' => null,
                'room_location' => null,
                'is_active' => true,
            ],
            [
                'division_name' => 'Bagian Keuangan & Umum',
                'pic_name' => null,
                'room_location' => null,
                'is_active' => true,
            ],
            [
                'division_name' => 'Bagian Perencanaan & Evaluasi',
                'pic_name' => null,
                'room_location' => null,
                'is_active' => true,
            ],
            [
                'division_name' => 'Ruang Manajer UPT Manado',
                'pic_name' => null,
                'room_location' => null,
                'is_active' => true,
            ],
            [
                'division_name' => 'Lainnya: (Menemui Seseorang / Isi Sendiri)',
                'pic_name' => 'Sesuai Nama yang Dituju',
                'room_location' => 'Area Kantor UPT Manado',
                'is_active' => true,
            ],
        ];

        foreach ($divisions as $divData) {
            Division::updateOrCreate(
                [
                    'office_location_id' => $headOffice->id,
                    'division_name' => $divData['division_name'],
                ],
                array_merge($divData, ['office_location_id' => $headOffice->id])
            );
        }

        // Contoh Gardu Induk: Gardu Induk Teling
        $teling = OfficeLocation::updateOrCreate(
            ['slug' => 'teling'],
            [
                'name' => 'Gardu Induk Teling',
                'address' => 'Jl. Tololiu Supit, Tingkulu, Kec. Wanea, Kota Manado, Sulawesi Utara',
                'welcome_title' => 'Buku Tamu Digital Gardu Induk Teling',
                'welcome_subtitle' => 'Silakan isi registrasi kunjungan dan patuhi prosedur keselamatan kerja (K3) sebelum memasuki area Gardu Induk Teling.',
                'is_head_office' => false,
                'is_active' => true,
            ]
        );

        OfficeLocation::seedDefaultDivisionsFor($teling);

        User::firstOrCreate(
            ['email' => 'admin.teling@bukutamu.com'],
            [
                'office_location_id' => $teling->id,
                'name' => 'Admin GI Teling',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'is_active' => true,
            ]
        );

        User::firstOrCreate(
            ['email' => 'operator.teling@bukutamu.com'],
            [
                'office_location_id' => $teling->id,
                'name' => 'Operator GI Teling',
                'password' => Hash::make('password'),
                'role' => 'operator',
                'is_active' => true,
            ]
        );

        // 3. Site Settings
        SiteSetting::current()->update([
            'organization_name' => 'Kantor Induk UPT Manado',
            'welcome_title' => 'Buku Tamu Digital UPT Manado',
            'welcome_subtitle' => 'Silakan isi registrasi kunjungan sebelum memasuki area kerja kantor induk PT PLN (Persero) UPT Manado.',
        ]);
    }
}
