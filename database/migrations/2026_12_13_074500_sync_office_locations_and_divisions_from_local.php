<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

return new class extends Migration
{
    public function up(): void
    {
        if (! DB::table('office_locations')->exists()) {
            return;
        }

        $now = now();

        // 1. Sinkronkan info detail Kantor Induk UPT Manado
        $headOffice = DB::table('office_locations')->where('is_head_office', true)->first();
        if ($headOffice) {
            DB::table('office_locations')
                ->where('id', $headOffice->id)
                ->update([
                    'name' => 'Kantor Induk UPT Manado',
                    'address' => 'Jl. Tompakwa No.1, Bumi Nyiur, Kec. Wanea, Kota Manado, Sulawesi Utara 95117',
                    'welcome_title' => 'Buku Tamu Digital UPT Manado',
                    'welcome_subtitle' => 'Silakan isi registrasi kunjungan sebelum memasuki area kerja kantor induk PT PLN (Persero) UPT Manado.',
                    'updated_at' => $now,
                ]);
        }

        // 2. Sinkronkan info detail Gardu Induk Teling
        DB::table('office_locations')
            ->where('slug', 'teling')
            ->update([
                'name' => 'Gardu Induk Teling',
                'address' => 'Jl. Tololiu Supit, Tingkulu, Kec. Wanea, Kota Manado, Sulawesi Utara',
                'welcome_title' => 'Buku Tamu Digital Gardu Induk Teling',
                'welcome_subtitle' => 'Silakan isi registrasi kunjungan dan patuhi prosedur keselamatan kerja (K3) sebelum memasuki area Gardu Induk Teling.',
                'updated_at' => $now,
            ]);

        // 3. Sinkronkan site_settings utama
        if (DB::table('site_settings')->where('id', 1)->exists()) {
            DB::table('site_settings')
                ->where('id', 1)
                ->update([
                    'organization_name' => 'Kantor Induk UPT Manado',
                    'welcome_title' => 'Buku Tamu Digital UPT Manado',
                    'welcome_subtitle' => 'Silakan isi registrasi kunjungan sebelum memasuki area kerja kantor induk PT PLN (Persero) UPT Manado.',
                    'updated_at' => $now,
                ]);
        }

        // 4. Sinkronkan 7 Divisi resmi Kantor Induk UPT Manado
        if ($headOffice) {
            $targetHeadDivisions = [
                [
                    'division_name' => 'Bagian Pelaksana & Pengadaan',
                    'pic_name' => null,
                    'room_location' => null,
                ],
                [
                    'division_name' => 'Bagian Konstruksi & Penyaluran',
                    'pic_name' => null,
                    'room_location' => null,
                ],
                [
                    'division_name' => 'Bagian K3L & Keamanan (Keselamatan, Kesehatan Kerja & Lingkungan)',
                    'pic_name' => null,
                    'room_location' => null,
                ],
                [
                    'division_name' => 'Bagian Keuangan & Umum',
                    'pic_name' => null,
                    'room_location' => null,
                ],
                [
                    'division_name' => 'Bagian Perencanaan & Evaluasi',
                    'pic_name' => null,
                    'room_location' => null,
                ],
                [
                    'division_name' => 'Ruang Manajer UPT Manado',
                    'pic_name' => null,
                    'room_location' => null,
                ],
                [
                    'division_name' => 'Lainnya: (Menemui Seseorang / Isi Sendiri)',
                    'pic_name' => 'Sesuai Nama yang Dituju',
                    'room_location' => 'Area Kantor UPT Manado',
                ],
            ];

            foreach ($targetHeadDivisions as $divData) {
                $existing = DB::table('divisions')
                    ->where('office_location_id', $headOffice->id)
                    ->where('division_name', $divData['division_name'])
                    ->first();

                if ($existing) {
                    DB::table('divisions')
                        ->where('id', $existing->id)
                        ->update([
                            'pic_name' => $divData['pic_name'],
                            'room_location' => $divData['room_location'],
                            'is_active' => true,
                            'updated_at' => $now,
                        ]);
                } else {
                    DB::table('divisions')->insert([
                        'office_location_id' => $headOffice->id,
                        'division_name' => $divData['division_name'],
                        'pic_name' => $divData['pic_name'],
                        'room_location' => $divData['room_location'],
                        'is_active' => true,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }

            $obsoleteDivisionNames = [
                'Bagian Operasi & Pemeliharaan Sistem Transmisi',
                'Bagian Konstruksi & Jaringan Transmisi',
                'Bagian PDKB (Pekerjaan Dalam Keadaan Bertegangan)',
                'Bagian Keuangan, Komunikasi & Umum',
                'Bagian Perencanaan & Evaluasi Sistem',
            ];

            $obsoleteDivisions = DB::table('divisions')
                ->where('office_location_id', $headOffice->id)
                ->whereIn('division_name', $obsoleteDivisionNames)
                ->get();

            foreach ($obsoleteDivisions as $obsolete) {
                $hasVisits = DB::table('visits')->where('division_id', $obsolete->id)->exists();
                if ($hasVisits) {
                    DB::table('divisions')
                        ->where('id', $obsolete->id)
                        ->update([
                            'is_active' => false,
                            'updated_at' => $now,
                        ]);
                } else {
                    DB::table('divisions')->where('id', $obsolete->id)->delete();
                }
            }

            // 5. Pastikan email Admin Kantor Induk menggunakan admin@pln.co.id tanpa menimpa password existing
            $plnAdminExists = DB::table('users')->where('email', 'admin@pln.co.id')->exists();
            if (! $plnAdminExists) {
                $legacyAdmin = DB::table('users')
                    ->where('email', 'admin@bukutamu.com')
                    ->where('office_location_id', $headOffice->id)
                    ->first();

                if ($legacyAdmin) {
                    DB::table('users')
                        ->where('id', $legacyAdmin->id)
                        ->update([
                            'email' => 'admin@pln.co.id',
                            'updated_at' => $now,
                        ]);
                } else {
                    DB::table('users')->insert([
                        'office_location_id' => $headOffice->id,
                        'name' => 'Administrator Utama',
                        'email' => 'admin@pln.co.id',
                        'email_verified_at' => $now,
                        'password' => Hash::make('password'),
                        'role' => 'admin',
                        'is_active' => true,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        // Data sync migration — no destructive rollback
    }
};
