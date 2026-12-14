<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('visit_members', function (Blueprint $table) {
            $table->longText('selfie_base64')->nullable()->after('signature_base64');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('visit_members', function (Blueprint $table) {
            $table->dropColumn('selfie_base64');
        });
    }
};
