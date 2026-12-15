<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $oldTeling = DB::table('office_locations')
            ->where('is_head_office', false)
            ->where('slug', 'teling')
            ->first();

        if ($oldTeling) {
            $hasSawangan = DB::table('office_locations')
                ->where('slug', 'sawangan')
                ->where('id', '!=', $oldTeling->id)
                ->exists();

            if (! $hasSawangan) {
                DB::table('office_locations')
                    ->where('id', $oldTeling->id)
                    ->update([
                        'name' => 'ULTG Sawangan',
                        'slug' => 'sawangan',
                        'ultg' => 'ULTG Sawangan',
                        'welcome_title' => 'Buku Tamu Digital ULTG Sawangan',
                        'welcome_subtitle' => 'Silakan isi registrasi kunjungan dan patuhi prosedur keselamatan kerja (K3) sebelum memasuki area kerja ULTG Sawangan.',
                        'updated_at' => now(),
                    ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Non-destructive data migration
    }
};
