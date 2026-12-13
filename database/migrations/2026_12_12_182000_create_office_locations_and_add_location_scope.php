<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('office_locations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('address')->nullable();
            $table->string('welcome_title')->nullable();
            $table->text('welcome_subtitle')->nullable();
            $table->boolean('is_head_office')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('office_location_id')
                ->nullable()
                ->after('id')
                ->constrained('office_locations')
                ->nullOnDelete();
        });

        Schema::table('divisions', function (Blueprint $table) {
            $table->foreignId('office_location_id')
                ->nullable()
                ->after('id')
                ->constrained('office_locations')
                ->nullOnDelete();
        });

        Schema::table('visits', function (Blueprint $table) {
            $table->foreignId('office_location_id')
                ->nullable()
                ->after('id')
                ->constrained('office_locations')
                ->nullOnDelete();
        });

        // Hanya backfill & seed data default bila database sudah memiliki data existing
        // (agar database test RefreshDatabase tetap bersih saat migration berjalan)
        $hasExistingData = DB::table('users')->exists()
            || DB::table('divisions')->exists()
            || DB::table('visits')->exists();

        if ($hasExistingData) {
            $now = now();

            $headOfficeId = DB::table('office_locations')->insertGetId([
                'name' => 'Kantor Induk UPT Manado',
                'slug' => 'upt-manado',
                'address' => 'Jl. Tompakwa No.1, Bumi Nyiur, Kec. Wanea, Kota Manado, Sulawesi Utara 95117',
                'welcome_title' => 'Buku Tamu Digital UPT Manado',
                'welcome_subtitle' => 'Silakan isi registrasi kunjungan sebelum memasuki area kerja kantor induk PT PLN (Persero) UPT Manado.',
                'is_head_office' => true,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            DB::table('users')->whereNull('office_location_id')->update(['office_location_id' => $headOfficeId]);
            DB::table('divisions')->whereNull('office_location_id')->update(['office_location_id' => $headOfficeId]);
            DB::table('visits')->whereNull('office_location_id')->update(['office_location_id' => $headOfficeId]);

            $telingId = DB::table('office_locations')->insertGetId([
                'name' => 'Gardu Induk Teling',
                'slug' => 'teling',
                'address' => 'Jl. Tololiu Supit, Tingkulu, Kec. Wanea, Kota Manado, Sulawesi Utara',
                'welcome_title' => 'Buku Tamu Digital Gardu Induk Teling',
                'welcome_subtitle' => 'Silakan isi registrasi kunjungan dan patuhi prosedur keselamatan kerja (K3) sebelum memasuki area Gardu Induk Teling.',
                'is_head_office' => false,
                'is_active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            $defaultSubstationDivisions = [
                [
                    'office_location_id' => $telingId,
                    'division_name' => 'Ruang Kontrol / Operator GI',
                    'pic_name' => 'Operator Piket Gardu Induk Teling',
                    'room_location' => 'Gedung Kontrol Utama',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'office_location_id' => $telingId,
                    'division_name' => 'Ruang Supervisor / Koordinator GI',
                    'pic_name' => 'Supervisor Gardu Induk Teling',
                    'room_location' => 'Kantor Administrasi GI',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'office_location_id' => $telingId,
                    'division_name' => 'Area Switchyard 150kV / 70kV',
                    'pic_name' => 'Penanggung Jawab K3 & Pemeliharaan',
                    'room_location' => 'Area Tegangan Tinggi (Switchyard)',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'office_location_id' => $telingId,
                    'division_name' => 'Pos Keamanan / Security GI',
                    'pic_name' => 'Komandan Regu Keamanan GI',
                    'room_location' => 'Pos Gerbang Utama',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'office_location_id' => $telingId,
                    'division_name' => 'Lainnya: (Menemui Seseorang / Isi Sendiri)',
                    'pic_name' => 'Isi Manual di Formulir',
                    'room_location' => 'Area Gardu Induk Teling',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ];

            DB::table('divisions')->insert($defaultSubstationDivisions);

            if (! DB::table('users')->where('email', 'admin.teling@bukutamu.com')->exists()) {
                DB::table('users')->insert([
                    'office_location_id' => $telingId,
                    'name' => 'Admin GI Teling',
                    'email' => 'admin.teling@bukutamu.com',
                    'email_verified_at' => $now,
                    'password' => Hash::make('password'),
                    'role' => 'admin',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            if (! DB::table('users')->where('email', 'operator.teling@bukutamu.com')->exists()) {
                DB::table('users')->insert([
                    'office_location_id' => $telingId,
                    'name' => 'Operator GI Teling',
                    'email' => 'operator.teling@bukutamu.com',
                    'email_verified_at' => $now,
                    'password' => Hash::make('password'),
                    'role' => 'operator',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('visits', function (Blueprint $table) {
            $table->dropConstrainedForeignId('office_location_id');
        });

        Schema::table('divisions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('office_location_id');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('office_location_id');
        });

        Schema::dropIfExists('office_locations');
    }
};
