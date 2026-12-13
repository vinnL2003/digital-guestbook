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
        // Ubah kolom users.role dari enum(['admin', 'operator']) menjadi string agar mendukung 'super_admin' di SQLite & MySQL
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 30)->default('operator')->change();
        });

        Schema::table('office_locations', function (Blueprint $table) {
            $table->string('contact_phone', 50)->nullable()->after('address');
            $table->text('announcement_text')->nullable()->after('welcome_subtitle');
        });

        // Sinkronisasi announcement & seed akun Admin Master bila database sudah berisi data
        if (DB::table('users')->exists() || DB::table('office_locations')->exists()) {
            $now = now();

            $siteAnnouncement = DB::table('site_settings')->value('announcement_text');
            if ($siteAnnouncement) {
                DB::table('office_locations')
                    ->where('is_head_office', true)
                    ->whereNull('announcement_text')
                    ->update(['announcement_text' => $siteAnnouncement]);
            }

            if (! DB::table('users')->where('email', 'master@bukutamu.com')->exists()) {
                DB::table('users')->insert([
                    'office_location_id' => null,
                    'name' => 'Administrator Master',
                    'email' => 'master@bukutamu.com',
                    'email_verified_at' => $now,
                    'password' => Hash::make('password'),
                    'role' => 'super_admin',
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        DB::table('users')->where('role', 'super_admin')->delete();

        Schema::table('office_locations', function (Blueprint $table) {
            $table->dropColumn(['contact_phone', 'announcement_text']);
        });
    }
};
