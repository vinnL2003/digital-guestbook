<?php

namespace Tests\Feature;

use App\Models\Division;
use App\Models\OfficeLocation;
use App\Models\SiteSetting;
use App\Models\User;
use App\Models\Visit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class GuestBookTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        SiteSetting::current();
    }

    public function test_welcome_page_can_be_rendered(): void
    {
        $response = $this->get(route('guest.welcome'));
        $response->assertStatus(200);
    }

    public function test_check_in_form_can_be_rendered(): void
    {
        Division::create([
            'division_name' => 'Dinas Kominfo',
            'pic_name' => 'Bpk. Hendra',
            'is_active' => true,
        ]);

        $response = $this->get(route('guest.check-in'));
        $response->assertStatus(200);
    }

    public function test_guest_can_register_with_signature(): void
    {
        $division = Division::create([
            'division_name' => 'Bagian Umum',
            'is_active' => true,
        ]);

        $sampleSignature = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAAAyCAYAAACqNX6+AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAE4SURBVHgB7dKxDcIwFEXRfxo2YCMmoxfKDAgFCgtQZglGgAokUuQoInmKnq5wjnR1dd8+5/t7vN/fNf88r7f78/x5r+vn3VfXfdfYp9/63+3x/vQ1f4a9b/6c6/Z1rZ0b3uN4r/3/H/e817j19/d63c9rfL29177e0/f6r3G99y/f6z/jvf7r3/u8t2vv3v3/rv2807f3/jG/9+3f+3rf3vf6t7/3eXv93699j/f9/rfv9Z/xXv91e5/3fv8Y977e77/7vO/3f1/v9b69b+/r16/rvfa1vr1v7+vX/f/t3/3/r/3/r//t3v333v+7e/ee3937vvd+/rv3e+9//d/X3/vv/3f/37/rN87f/dfvf/v3v/t7v6/7/d/f+6/3r/7X633r/79/f15r/2/fr2vf67Xev/f/31/39/Wfvtbfftf/v/fr+vdv99/ff/dfw8g8d3R+ZzEAAAABJRU5ErkJggg==';

        $response = $this->post(route('guest.check-in.store'), [
            'visitor_name' => 'Budi Santoso',
            'institution' => 'PT Solusi Digital',
            'phone_number' => '08123456789',
            'division_id' => $division->id,
            'visitor_count' => 2,
            'purpose' => 'Rapat koordinasi teknis',
            'signature_base64' => $sampleSignature,
        ]);

        $this->assertDatabaseHas('visits', [
            'visitor_name' => 'Budi Santoso',
            'institution' => 'PT Solusi Digital',
            'status' => 'checked_in',
        ]);

        $visit = Visit::first();
        $response->assertRedirect(route('guest.ticket', $visit->ticket_code));
    }

    public function test_group_visit_saves_each_member_name_and_signature(): void
    {
        $division = Division::create([
            'division_name' => 'Bagian Protokol',
            'is_active' => true,
        ]);

        $sig1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAAAyCAYAAACqNX6+AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAE4SURBVHgB7dKxDcIwFEXRfxo2YCMmoxfKDAgFCgtQZglGgAokUuQoInmKnq5wjnR1dd8+5/t7vN/fNf88r7f78/x5r+vn3VfXfdfYp9/63+3x/vQ1f4a9b/6c6/Z1rZ0b3uN4r/3/H/e817j19/d63c9rfL29177e0/f6r3G99y/f6z/jvf7r3/u8t2vv3v3/rv2807f3/jG/9+3f+3rf3vf6t7/3eXv93699j/f9/rfv9Z/xXv91e5/3fv8Y977e77/7vO/3f1/v9b69b+/r16/rvfa1vr1v7+vX/f/t3/3/r/3/r//t3v333v+7e/ee3937vvd+/rv3e+9//d/X3/vv/3f/37/rN87f/dfvf/v3v/t7v6/7/d/f+6/3r/7X633r/79/f15r/2/fr2vf67Xev/f/31/39/Wfvtbfftf/v/fr+vdv99/ff/dfw8g8d3R+ZzEAAAABJRU5ErkJggg==';
        $sig2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAAAyCAYAAACqNX6+AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAE4SURBVHgB7dKxDcIwFEXRfxo2YCMmoxfKDAgFCgtQZglGgAokUuQoInmKnq5wjnR1dd8+5/t7vN/fNf88r7f78/x5r+vn3VfXfdfYp9/63+3x/vQ1f4a9b/6c6/Z1rZ0b3uN4r/3/H/e817j19/d63c9rfL29177e0/f6r3G99y/f6z/jvf7r3/u8t2vv3v3/rv2807f3/jG/9+3f+3rf3vf6t7/3eXv93699j/f9/rfv9Z/xXv91e5/3fv8Y977e77/7vO/3f1/v9b69b+/r16/rvfa1vr1v7+vX/f/t3/3/r/3/r//t3v333v+7e/ee3937vvd+/rv3e+9//d/X3/vv/3f/37/rN87f/dfvf/v3v/t7v6/7/d/f+6/3r/7X633r/79/f15r/2/fr2vf67Xev/f/31/39/Wfvtbfftf/v/fr+vdv99/ff/dfw8g8d3R+ZzEAAAABJRU5ErkJggg==';

        $response = $this->post(route('guest.check-in.store'), [
            'visitor_name' => 'Ahmad Fauzi',
            'institution' => 'Kementerian Keuangan',
            'phone_number' => '082199887766',
            'division_id' => $division->id,
            'visitor_count' => 2,
            'purpose' => 'Konsultasi e-Budgeting',
            'signature_base64' => $sig1,
            'members' => [
                ['name' => 'Ahmad Fauzi', 'signature_base64' => $sig1],
                ['name' => 'Rina Sasmita', 'signature_base64' => $sig2],
            ],
        ]);

        $this->assertDatabaseHas('visits', [
            'visitor_name' => 'Ahmad Fauzi',
            'visitor_count' => 2,
        ]);

        $this->assertDatabaseHas('visit_members', [
            'name' => 'Ahmad Fauzi',
            'is_leader' => true,
        ]);

        $this->assertDatabaseHas('visit_members', [
            'name' => 'Rina Sasmita',
            'is_leader' => false,
        ]);

        $visit = Visit::first();
        $this->assertCount(2, $visit->members);
    }

    public function test_guest_can_register_with_other_custom_person_division(): void
    {
        $division = Division::create([
            'division_name' => 'Lainnya: (Menemui Seseorang / Isi Sendiri)',
            'pic_name' => 'Sesuai Nama yang Dituju',
            'is_active' => true,
        ]);

        $sampleSignature = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAAAyCAYAAACqNX6+AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAE4SURBVHgB7dKxDcIwFEXRfxo2YCMmoxfKDAgFCgtQZglGgAokUuQoInmKnq5wjnR1dd8+5/t7vN/fNf88r7f78/x5r+vn3VfXfdfYp9/63+3x/vQ1f4a9b/6c6/Z1rZ0b3uN4r/3/H/e817j19/d63c9rfL29177e0/f6r3G99y/f6z/jvf7r3/u8t2vv3v3/rv2807f3/jG/9+3f+3rf3vf6t7/3eXv93699j/f9/rfv9Z/xXv91e5/3fv8Y977e77/7vO/3f1/v9b69b+/r16/rvfa1vr1v7+vX/f/t3/3/r/3/r//t3v333v+7e/ee3937vvd+/rv3e+9//d/X3/vv/3f/37/rN87f/dfvf/v3v/t7v6/7/d/f+6/3r/7X633r/79/f15r/2/fr2vf67Xev/f/31/39/Wfvtbfftf/v/fr+vdv99/ff/dfw8g8d3R+ZzEAAAABJRU5ErkJggg==';

        $response = $this->post(route('guest.check-in.store'), [
            'visitor_name' => 'Ricky Tangkuman',
            'institution' => 'Mitra Mandiri',
            'phone_number' => '081122334455',
            'division_id' => $division->id,
            'destination_person' => 'Bpk. Hendra Wowor (Staff Operasi)',
            'visitor_count' => 1,
            'purpose' => 'Menyerahkan dokumen perbaikan trafo',
            'signature_base64' => $sampleSignature,
        ]);

        $this->assertDatabaseHas('visits', [
            'visitor_name' => 'Ricky Tangkuman',
            'destination_person' => 'Bpk. Hendra Wowor (Staff Operasi)',
            'division_id' => $division->id,
        ]);

        $visit = Visit::where('visitor_name', 'Ricky Tangkuman')->first();
        $response->assertRedirect(route('guest.ticket', $visit->ticket_code));
    }

    public function test_guest_cannot_submit_without_signature(): void
    {
        $division = Division::create([
            'division_name' => 'Bagian Umum',
            'is_active' => true,
        ]);

        $response = $this->post(route('guest.check-in.store'), [
            'visitor_name' => 'Budi Santoso',
            'institution' => 'PT Solusi Digital',
            'phone_number' => '08123456789',
            'division_id' => $division->id,
            'visitor_count' => 1,
            'purpose' => 'Konsultasi',
            'signature_base64' => '',
        ]);

        $response->assertSessionHasErrors('signature_base64');
        $this->assertDatabaseCount('visits', 0);
    }

    public function test_operator_can_check_out_visitor(): void
    {
        $operator = User::create([
            'name' => 'Resepsionis',
            'email' => 'operator@test.com',
            'password' => bcrypt('password'),
            'role' => 'operator',
            'is_active' => true,
        ]);

        $division = Division::create([
            'division_name' => 'Bagian Umum',
            'is_active' => true,
        ]);

        $visit = Visit::create([
            'ticket_code' => 'VST-TEST01',
            'visitor_name' => 'Dewi Anggraeni',
            'institution' => 'Dinas Pendidikan',
            'phone_number' => '0899999999',
            'division_id' => $division->id,
            'visitor_count' => 1,
            'purpose' => 'Kunjungan kerja',
            'signature_base64' => 'data:image/png;base64,demo',
            'status' => 'checked_in',
            'check_in_time' => now(),
        ]);

        $response = $this->actingAs($operator)->post(route('visits.checkout', $visit->id));

        $visit->refresh();
        $this->assertEquals('checked_out', $visit->status);
        $this->assertNotNull($visit->check_out_time);
        $this->assertEquals($operator->id, $visit->checked_out_by);
    }

    public function test_dashboard_sanitizes_date_filter_bounds(): void
    {
        $operator = User::create([
            'name' => 'Operator',
            'email' => 'operator2@test.com',
            'password' => bcrypt('password'),
            'role' => 'operator',
            'is_active' => true,
        ]);

        // Year below 2026 should be sanitized to default
        $response = $this->actingAs($operator)->get(route('dashboard', ['date' => '2024-05-10']));
        $response->assertOk();
        $response->assertInertia(fn ($page) => 
            $page->where('filters.date', fn ($date) => (int)explode('-', $date)[0] >= 2026)
        );

        // 5-digit year should be sanitized to default
        $response5Digit = $this->actingAs($operator)->get(route('dashboard', ['date' => '20260-01-01']));
        $response5Digit->assertOk();
        $response5Digit->assertInertia(fn ($page) => 
            $page->where('filters.date', fn ($date) => strlen(explode('-', $date)[0]) === 4)
        );
    }

    public function test_operator_can_view_qr_poster_page(): void
    {
        $operator = User::create([
            'name' => 'Operator',
            'email' => 'operator_poster@test.com',
            'password' => bcrypt('password'),
            'role' => 'operator',
            'is_active' => true,
        ]);

        $response = $this->actingAs($operator)->get(route('admin.qr-poster'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->component('Admin/QrPoster'));
    }

    public function test_guest_can_view_checkout_page(): void
    {
        $response = $this->get(route('guest.check-out'));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page->component('Guest/CheckOut'));
    }

    public function test_guest_can_lookup_ticket_and_self_checkout(): void
    {
        $division = Division::create([
            'division_name' => 'K3L & Keamanan',
            'is_active' => true,
        ]);

        $visit = Visit::create([
            'ticket_code' => 'PLN-TEST-1234',
            'visitor_name' => 'Ferry Sompie',
            'institution' => 'Mitra Vendor PLN',
            'phone_number' => '081234567890',
            'division_id' => $division->id,
            'visitor_count' => 1,
            'purpose' => 'Maintenance Jaringan',
            'signature_base64' => 'data:image/png;base64,fake-sig',
            'check_in_time' => now()->subHours(2),
            'status' => 'checked_in',
        ]);

        // Lookup with ticket code in query string
        $lookupResponse = $this->get(route('guest.check-out', ['ticket' => $visit->ticket_code]));
        $lookupResponse->assertOk();
        $lookupResponse->assertInertia(fn ($page) => 
            $page->component('Guest/CheckOut')
                 ->has('visit')
                 ->where('visit.ticket_code', 'PLN-TEST-1234')
        );

        // Process self check-out
        $checkOutResponse = $this->post(route('guest.check-out.process'), [
            'ticket_code' => $visit->ticket_code,
        ]);

        $checkOutResponse->assertRedirect(route('guest.ticket', $visit->ticket_code));

        $visit->refresh();
        $this->assertEquals('checked_out', $visit->status);
        $this->assertNotNull($visit->check_out_time);
    }

    public function test_authenticated_user_can_fetch_sync_status(): void
    {
        $operator = User::create([
            'name' => 'Operator Pos',
            'email' => 'operator_sync@test.com',
            'password' => bcrypt('password'),
            'role' => 'operator',
            'is_active' => true,
        ]);

        $response = $this->actingAs($operator)->get(route('admin.sync-status'));
        $response->assertOk();
        $response->assertJsonStructure([
            'fingerprint',
            'last_updated',
            'active_now',
            'checked_out_today',
            'total_count',
        ]);
    }

    public function test_admin_can_update_security_induction_settings(): void
    {
        $admin = User::create([
            'name' => 'Admin K3',
            'email' => 'admin_k3@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->post(route('admin.settings.update'), [
            'security_induction_title' => 'Induksi Keselamatan Kerja PT PLN UPT Manado',
            'security_induction_content' => 'Aturan zonasi khusus Gardu Induk & Saluran Transmisi.',
            'is_security_induction_active' => true,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('site_settings', [
            'security_induction_title' => 'Induksi Keselamatan Kerja PT PLN UPT Manado',
            'is_security_induction_active' => 1,
        ]);
    }

    public function test_admin_can_reset_security_induction_to_default(): void
    {
        $admin = User::create([
            'name' => 'Admin K3 Reset',
            'email' => 'admin_k3_reset@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $setting = SiteSetting::current();
        $setting->update([
            'security_induction_title' => 'Judul Berubah',
            'security_induction_content' => 'Konten berubah',
            'is_security_induction_active' => false,
        ]);

        $response = $this->actingAs($admin)->post(route('admin.settings.reset-induction'));
        $response->assertRedirect();

        $setting->refresh();
        $this->assertEquals('Security Induction PT PLN (Persero) UPT Manado', $setting->security_induction_title);
        $this->assertTrue($setting->is_security_induction_active);
        $this->assertStringContainsString('ZONA TERTUTUP (MERAH)', $setting->security_induction_content);
    }

    public function test_check_in_page_shares_security_induction(): void
    {
        $response = $this->get(route('guest.check-in'));
        $response->assertOk();
        $response->assertInertia(fn ($page) =>
            $page->component('Guest/CheckIn')
                 ->has('setting.security_induction_title')
                 ->has('setting.security_induction_content')
                 ->has('setting.is_security_induction_active')
        );
    }

    public function test_guest_can_register_with_visit_zone(): void
    {
        $division = Division::create([
            'division_name' => 'Bagian Operasi & Pemeliharaan',
            'is_active' => true,
        ]);

        $sampleSignature = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAAAyCAYAAACqNX6+AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAE4SURBVHgB7dKxDcIwFEXRfxo2YCMmoxfKDAgFCgtQZglGgAokUuQoInmKnq5wjnR1dd8+5/t7vN/fNf88r7f78/x5r+vn3VfXfdfYp9/63+3x/vQ1f4a9b/6c6/Z1rZ0b3uN4r/3/H/e817j19/d63c9rfL29177e0/f6r3G99y/f6z/jvf7r3/u8t2vv3v3/rv2807f3/jG/9+3f+3rf3vf6t7/3eXv93699j/f9/rfv9Z/xXv91e5/3fv8Y977e77/7vO/3f1/v9b69b+/r16/rvfa1vr1v7+vX/f/t3/3/r/3/r//t3v333v+7e/ee3937vvd+/rv3e+9//d/X3/vv/3f/37/rN87f/dfvf/v3v/t7v6/7/d/f+6/3r/7X633r/79/f15r/2/fr2vf67Xev/f/31/39/Wfvtbfftf/v/fr+vdv99/ff/dfw8g8d3R+ZzEAAAABJRU5ErkJggg==';

        $response = $this->post(route('guest.check-in.store'), [
            'visitor_name' => 'Rizky Pratama',
            'institution' => 'PT Mitra Transmisi',
            'phone_number' => '081299998888',
            'division_id' => $division->id,
            'visit_zone' => 'merah',
            'visitor_count' => 1,
            'purpose' => 'Inspeksi area gardu induk',
            'signature_base64' => $sampleSignature,
        ]);

        $this->assertDatabaseHas('visits', [
            'visitor_name' => 'Rizky Pratama',
            'visit_zone' => 'merah',
            'status' => 'checked_in',
        ]);

        $visit = Visit::where('visitor_name', 'Rizky Pratama')->first();
        $response->assertRedirect(route('guest.ticket', $visit->ticket_code));
    }

    public function test_guest_can_find_badge_by_ticket_code(): void
    {
        $division = Division::create([
            'division_name' => 'Bagian Umum',
            'is_active' => true,
        ]);

        $visit = Visit::create([
            'ticket_code' => 'VST-112233',
            'visitor_name' => 'Dewi Lestari',
            'institution' => 'PT Mitra PLN',
            'phone_number' => '081234567890',
            'division_id' => $division->id,
            'visit_zone' => 'biru',
            'visitor_count' => 1,
            'purpose' => 'Koordinasi dokumen',
            'signature_base64' => 'data:image/png;base64,test',
            'status' => 'checked_in',
            'check_in_time' => now(),
        ]);

        $response = $this->post(route('guest.find-badge'), [
            'query' => '#vst-112233',
        ]);

        $response->assertRedirect(route('guest.ticket', $visit->ticket_code));
    }

    public function test_guest_can_find_badge_by_phone_number(): void
    {
        $division = Division::create([
            'division_name' => 'Bagian K3L',
            'is_active' => true,
        ]);

        $visit = Visit::create([
            'ticket_code' => 'VST-445566',
            'visitor_name' => 'Hendra Wijaya',
            'institution' => 'CV Karya Mandiri',
            'phone_number' => '0813-4567-8901',
            'division_id' => $division->id,
            'visit_zone' => 'kuning',
            'visitor_count' => 1,
            'purpose' => 'Inspeksi alat',
            'signature_base64' => 'data:image/png;base64,test',
            'status' => 'checked_in',
            'check_in_time' => now(),
        ]);

        $response = $this->post(route('guest.find-badge'), [
            'query' => '+62 81345678901',
        ]);

        $response->assertRedirect(route('guest.ticket', $visit->ticket_code));
    }

    public function test_find_badge_returns_error_when_not_found(): void
    {
        $response = $this->post(route('guest.find-badge'), [
            'query' => '089999999999',
        ]);

        $response->assertSessionHasErrors('query');
    }

    public function test_substation_guest_can_check_in_and_dashboard_is_strictly_isolated(): void
    {
        $headOffice = OfficeLocation::headOffice();
        $headDivision = Division::create([
            'office_location_id' => $headOffice->id,
            'division_name' => 'Bagian Perencanaan UPT',
            'is_active' => true,
        ]);

        $giTeling = OfficeLocation::create([
            'name' => 'Gardu Induk Teling',
            'slug' => 'teling',
            'is_head_office' => false,
            'is_active' => true,
        ]);

        $giDivision = Division::create([
            'office_location_id' => $giTeling->id,
            'division_name' => 'Ruang Kontrol GI Teling',
            'is_active' => true,
        ]);

        $response = $this->post(route('guest.gi.check-in.store', $giTeling->slug), [
            'visitor_name' => 'Teknisi Lapangan',
            'institution' => 'PT Mitra Energi',
            'phone_number' => '081122334455',
            'division_id' => $giDivision->id,
            'visit_zone' => 'kuning',
            'visitor_count' => 1,
            'purpose' => 'Pemeliharaan PMT',
            'signature_base64' => 'data:image/png;base64,' . str_repeat('A', 60),
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('visits', [
            'visitor_name' => 'Teknisi Lapangan',
            'office_location_id' => $giTeling->id,
            'division_id' => $giDivision->id,
        ]);

        $giVisit = Visit::where('visitor_name', 'Teknisi Lapangan')->firstOrFail();

        $headVisit = Visit::create([
            'office_location_id' => $headOffice->id,
            'ticket_code' => 'VST-HEAD01',
            'visitor_name' => 'Tamu Kantor Induk',
            'institution' => 'Vendor Pusat',
            'phone_number' => '081200001111',
            'division_id' => $headDivision->id,
            'visit_zone' => 'biru',
            'visitor_count' => 1,
            'purpose' => 'Rapat evaluasi',
            'signature_base64' => 'data:image/png;base64,test',
            'status' => 'checked_in',
            'check_in_time' => now(),
        ]);

        $headAdmin = User::factory()->create([
            'office_location_id' => $headOffice->id,
            'role' => 'admin',
            'is_active' => true,
        ]);

        $giAdmin = User::factory()->create([
            'office_location_id' => $giTeling->id,
            'role' => 'admin',
            'is_active' => true,
        ]);

        $masterAdmin = User::factory()->create([
            'office_location_id' => null,
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        // Admin GI Teling & Admin Kantor UPT tidak bisa mengakses Master Gardu Induk maupun check-out tamu kantor lain
        $this->actingAs($giAdmin)->get(route('admin.locations.index'))->assertStatus(403);
        $this->actingAs($headAdmin)->get(route('admin.locations.index'))->assertStatus(403);
        $this->actingAs($giAdmin)->post(route('visits.checkout', $headVisit->id))->assertStatus(403);

        // Admin Kantor Induk tidak bisa check-out tamu GI Teling
        $this->actingAs($headAdmin)->post(route('visits.checkout', $giVisit->id))->assertStatus(403);

        // Admin Master (super_admin) bisa mengakses Master Kantor & Gardu Induk
        $this->actingAs($masterAdmin)->get(route('admin.locations.index'))->assertOk();
    }

    public function test_isolated_login_portals_and_cross_office_session_switching(): void
    {
        $headOffice = OfficeLocation::headOffice();
        $giTeling = OfficeLocation::create([
            'name' => 'Gardu Induk Teling',
            'slug' => 'teling',
            'is_head_office' => false,
            'is_active' => true,
        ]);

        $headAdmin = User::factory()->create([
            'office_location_id' => $headOffice->id,
            'role' => 'admin',
            'is_active' => true,
        ]);

        $giAdmin = User::factory()->create([
            'office_location_id' => $giTeling->id,
            'role' => 'admin',
            'is_active' => true,
        ]);

        $masterAdmin = User::factory()->create([
            'office_location_id' => null,
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        // Saat Kantor UPT sudah login, membuka /gi/teling/login tetap menampilkan halaman login GI Teling (tidak redirect ke dasbor UPT)
        $this->actingAs($headAdmin)
            ->get(route('gi.login', $giTeling->slug))
            ->assertOk();

        // Akun Kantor UPT & Master ditolak di portal login GI Teling
        $this->post(route('gi.login.store', $giTeling->slug), [
            'email' => $headAdmin->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');

        $this->post(route('gi.login.store', $giTeling->slug), [
            'email' => $masterAdmin->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');

        // Login menggunakan akun GI Teling di /gi/teling/login berhasil & beralih ke akun GI Teling
        $this->actingAs($headAdmin)
            ->post(route('gi.login.store', $giTeling->slug), [
                'email' => $giAdmin->email,
                'password' => 'password',
            ])
            ->assertRedirect(route('dashboard', absolute: false));

        $this->assertAuthenticatedAs($giAdmin);

        // Akun GI Teling ditolak di /login dan /master/login
        $this->post(route('login'), [
            'email' => $giAdmin->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');

        $this->post(route('master.login.store'), [
            'email' => $giAdmin->email,
            'password' => 'password',
        ])->assertSessionHasErrors('email');

        // Admin Master masuk via /master/login dan diarahkan ke Master Kantor & Gardu Induk
        $this->post(route('master.login.store'), [
            'email' => $masterAdmin->email,
            'password' => 'password',
        ])->assertRedirect(route('admin.locations.index', absolute: false));

        $this->assertAuthenticatedAs($masterAdmin);
    }

    public function test_office_admin_can_update_own_office_details_and_gi_creation_requires_admin(): void
    {
        $headOffice = OfficeLocation::headOffice();
        $giTeling = OfficeLocation::create([
            'name' => 'Gardu Induk Teling',
            'slug' => 'teling',
            'is_head_office' => false,
            'is_active' => true,
        ]);

        $giAdmin = User::factory()->create([
            'office_location_id' => $giTeling->id,
            'role' => 'admin',
            'is_active' => true,
        ]);

        $masterAdmin = User::factory()->create([
            'office_location_id' => null,
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        // Admin GI dapat mengubah info detail kantornya sendiri
        $this->actingAs($giAdmin)->post(route('admin.settings.update'), [
            'name' => 'Gardu Induk 150kV Teling',
            'address' => 'Jl. Teling Atas No. 10',
            'contact_phone' => '0431-999888',
            'welcome_title' => 'Selamat Datang di GI Teling',
            'welcome_subtitle' => 'Patuhi K3 dan APD wajib.',
            'announcement_text' => 'Wajib lapor pos security sebelum masuk switchyard.',
        ])->assertRedirect();

        $this->assertDatabaseHas('office_locations', [
            'id' => $giTeling->id,
            'name' => 'Gardu Induk 150kV Teling',
            'address' => 'Jl. Teling Atas No. 10',
            'contact_phone' => '0431-999888',
            'announcement_text' => 'Wajib lapor pos security sebelum masuk switchyard.',
        ]);

        // Kantor Induk UPT Manado tidak ikut berubah
        $headOffice->refresh();
        $this->assertNotEquals('Gardu Induk 150kV Teling', $headOffice->name);

        // Admin Master menambah GI baru TANPA akun admin wajib gagal validasi
        $this->actingAs($masterAdmin)->post(route('admin.locations.store'), [
            'name' => 'Gardu Induk Bitung',
            'slug' => 'bitung',
            'seed_default_divisions' => true,
        ])->assertSessionHasErrors(['admin_name', 'admin_email', 'admin_password']);

        // Admin Master menambah GI baru DENGAN akun admin wajib berhasil
        $this->actingAs($masterAdmin)->post(route('admin.locations.store'), [
            'name' => 'Gardu Induk Bitung',
            'slug' => 'bitung',
            'seed_default_divisions' => true,
            'admin_name' => 'Admin GI Bitung',
            'admin_email' => 'admin.bitung@bukutamu.com',
            'admin_password' => 'password123',
        ])->assertRedirect();

        $this->assertDatabaseHas('office_locations', ['slug' => 'bitung']);
        $this->assertDatabaseHas('users', [
            'email' => 'admin.bitung@bukutamu.com',
            'role' => 'admin',
        ]);
    }

    public function test_office_logo_upload_welcome_text_and_ultg_options(): void
    {
        $giTeling = OfficeLocation::create([
            'name' => 'Gardu Induk Teling',
            'slug' => 'teling',
            'ultg' => 'ULTG Sawangan',
            'is_head_office' => false,
            'is_active' => true,
        ]);

        $giAdmin = User::factory()->create([
            'office_location_id' => $giTeling->id,
            'role' => 'admin',
            'is_active' => true,
        ]);

        $masterAdmin = User::factory()->create([
            'office_location_id' => null,
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        // Admin GI upload logo + ubah kata sambutan halaman pertama
        $fakeLogo = UploadedFile::fake()->createWithContent(
            'gi-teling.svg',
            '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#125D72"/></svg>'
        );

        $this->actingAs($giAdmin)->post(route('admin.settings.update'), [
            'welcome_title' => 'Selamat Datang di GI Teling',
            'welcome_subtitle' => 'Silakan lakukan registrasi tamu sebelum masuk.',
            'logo' => $fakeLogo,
        ])->assertRedirect();

        $giTeling->refresh();
        $this->assertNotNull($giTeling->logo_url);
        $this->assertStringStartsWith('/uploads/office-logos/', $giTeling->logo_url);
        $this->assertFileExists(public_path(ltrim($giTeling->logo_url, '/')));

        $uploadedPath = $giTeling->logo_url;

        // Reset ke logo default
        $this->actingAs($giAdmin)->post(route('admin.settings.update'), [
            'welcome_title' => 'Selamat Datang di GI Teling',
            'remove_logo' => true,
        ])->assertRedirect();

        $giTeling->refresh();
        $this->assertNull($giTeling->logo_url);
        $this->assertFileDoesNotExist(public_path(ltrim($uploadedPath, '/')));

        // Admin Master tidak bisa memakai ULTG di luar daftar resmi
        $this->actingAs($masterAdmin)->post(route('admin.locations.store'), [
            'name' => 'Gardu Induk Test',
            'slug' => 'test-gi',
            'ultg' => 'ULTG Tidak Valid',
            'admin_name' => 'Admin Test',
            'admin_email' => 'admin.testgi@bukutamu.com',
            'admin_password' => 'password123',
        ])->assertSessionHasErrors('ultg');

        // Admin Master tambah GI baru dengan ULTG Lopana + logo
        $fakeLogo2 = UploadedFile::fake()->createWithContent(
            'gi-lopana.svg',
            '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#14A2BA"/></svg>'
        );

        $this->actingAs($masterAdmin)->post(route('admin.locations.store'), [
            'name' => 'Gardu Induk Lopana',
            'slug' => 'lopana',
            'ultg' => 'ULTG Lopana',
            'logo' => $fakeLogo2,
            'admin_name' => 'Admin Lopana',
            'admin_email' => 'admin.lopana@bukutamu.com',
            'admin_password' => 'password123',
        ])->assertRedirect();

        $lopana = OfficeLocation::where('slug', 'lopana')->firstOrFail();
        $this->assertSame('ULTG Lopana', $lopana->ultg);
        $this->assertNotNull($lopana->logo_url);

        // Admin Master edit ULTG ke ULTG Kotamobagu
        $this->actingAs($masterAdmin)->put(route('admin.locations.update', $lopana->id), [
            'name' => 'Gardu Induk Lopana',
            'slug' => 'lopana',
            'ultg' => 'ULTG Kotamobagu',
        ])->assertRedirect();

        $lopana->refresh();
        $this->assertSame('ULTG Kotamobagu', $lopana->ultg);

        // Bersihkan file dummy setelah test selesai
        OfficeLocation::deleteStoredLogo($lopana->logo_url);
    }

    public function test_guest_can_submit_selfie_during_check_in(): void
    {
        $headOffice = OfficeLocation::headOffice();
        $division = Division::create([
            'office_location_id' => $headOffice->id,
            'division_name' => 'Bidang Operasi',
            'room_location' => 'Lantai 2',
            'is_active' => true,
        ]);

        $fakeSignature = 'data:image/png;base64,' . str_repeat('A', 60);
        $fakeSelfieLeader = 'data:image/jpeg;base64,' . str_repeat('B', 80);
        $fakeSelfieMember = 'data:image/jpeg;base64,' . str_repeat('C', 80);

        $response = $this->post(route('guest.check-in.store'), [
            'visitor_name' => 'Budi Swafoto',
            'institution' => 'PT Mitra Energi',
            'phone_number' => '081234567890',
            'division_id' => $division->id,
            'visit_zone' => 'biru',
            'visitor_count' => 2,
            'purpose' => 'Koordinasi teknis gardu',
            'signature_base64' => $fakeSignature,
            'selfie_base64' => $fakeSelfieLeader,
            'members' => [
                [
                    'name' => 'Budi Swafoto',
                    'signature_base64' => $fakeSignature,
                    'selfie_base64' => $fakeSelfieLeader,
                ],
                [
                    'name' => 'Ani Anggota',
                    'signature_base64' => $fakeSignature,
                    'selfie_base64' => $fakeSelfieMember,
                ],
            ],
        ]);

        $response->assertRedirect();

        $this->assertDatabaseHas('visits', [
            'visitor_name' => 'Budi Swafoto',
            'selfie_base64' => $fakeSelfieLeader,
        ]);

        $this->assertDatabaseHas('visit_members', [
            'name' => 'Budi Swafoto',
            'selfie_base64' => $fakeSelfieLeader,
            'is_leader' => true,
        ]);

        $this->assertDatabaseHas('visit_members', [
            'name' => 'Ani Anggota',
            'selfie_base64' => $fakeSelfieMember,
            'is_leader' => false,
        ]);
    }
}
