<?php

namespace App\Http\Controllers;

use App\Models\Division;
use App\Models\OfficeLocation;
use App\Models\SiteSetting;
use App\Models\Visit;
use App\Models\VisitMember;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class GuestController extends Controller
{
    private function resolveSubstation(string $slug): OfficeLocation
    {
        return OfficeLocation::active()
            ->substations()
            ->where('slug', $slug)
            ->firstOrFail();
    }

    /**
     * Halaman Utama / Sambutan Registrasi Tamu & QR Code (Kantor Induk)
     */
    public function welcome(): Response
    {
        return $this->renderWelcome(OfficeLocation::headOffice());
    }

    /**
     * Halaman Utama / Sambutan Registrasi Tamu & QR Code (Gardu Induk)
     */
    public function welcomeSubstation(string $slug): Response
    {
        return $this->renderWelcome($this->resolveSubstation($slug));
    }

    private function renderWelcome(OfficeLocation $location): Response
    {
        $setting = SiteSetting::current();
        $todayVisitsCount = Visit::where('office_location_id', $location->id)
            ->whereDate('check_in_time', Carbon::today())
            ->count();
        $currentlyActive = Visit::where('office_location_id', $location->id)
            ->where('status', 'checked_in')
            ->whereDate('check_in_time', Carbon::today())
            ->count();

        $host = request()->getHost();
        $port = request()->getPort();
        $portSuffix = ($port && $port != 80 && $port != 443) ? ":{$port}" : '';
        $qrHost = in_array($host, ['localhost', '127.0.0.1']) ? '192.168.1.25' : $host;
        $checkInUrl = request()->getScheme()."://{$qrHost}{$portSuffix}".$location->checkInPath();

        return Inertia::render('Welcome', [
            'setting' => $setting,
            'location' => $location,
            'todayVisitsCount' => $todayVisitsCount,
            'currentlyActive' => $currentlyActive,
            'checkInUrl' => $checkInUrl,
        ]);
    }

    /**
     * Formulir Registrasi Mandiri Tamu (Kantor Induk)
     */
    public function checkInForm(): Response
    {
        return $this->renderCheckIn(OfficeLocation::headOffice());
    }

    /**
     * Formulir Registrasi Mandiri Tamu (Gardu Induk)
     */
    public function checkInSubstationForm(string $slug): Response
    {
        return $this->renderCheckIn($this->resolveSubstation($slug));
    }

    private function renderCheckIn(OfficeLocation $location): Response
    {
        $setting = SiteSetting::current();
        $divisions = Division::active()
            ->where('office_location_id', $location->id)
            ->orderByRaw("CASE WHEN LOWER(division_name) LIKE '%lainnya%' THEN 1 ELSE 0 END")
            ->orderBy('division_name')
            ->get();

        return Inertia::render('Guest/CheckIn', [
            'setting' => $setting,
            'location' => $location,
            'divisions' => $divisions,
        ]);
    }

    /**
     * Simpan Kunjungan & Tanda Tangan (Kantor Induk)
     */
    public function storeCheckIn(Request $request)
    {
        return $this->handleStoreCheckIn($request, OfficeLocation::headOffice());
    }

    /**
     * Simpan Kunjungan & Tanda Tangan (Gardu Induk)
     */
    public function storeSubstationCheckIn(Request $request, string $slug)
    {
        return $this->handleStoreCheckIn($request, $this->resolveSubstation($slug));
    }

    private function handleStoreCheckIn(Request $request, OfficeLocation $location)
    {
        $validated = $request->validate([
            'visitor_name' => ['required', 'string', 'max:255'],
            'institution' => ['required', 'string', 'max:255'],
            'phone_number' => ['required', 'string', 'max:30'],
            'division_id' => [
                'required',
                Rule::exists('divisions', 'id')->where('office_location_id', $location->id),
            ],
            'destination_person' => ['nullable', 'string', 'max:255'],
            'visit_zone' => ['nullable', 'in:merah,kuning,biru,hijau'],
            'visitor_count' => ['required', 'integer', 'min:1', 'max:100'],
            'purpose' => ['required', 'string'],
            'signature_base64' => ['required', 'string', 'min:50'],
            'selfie_base64' => ['nullable', 'string'],
            'members' => ['nullable', 'array'],
            'members.*.name' => ['required_with:members', 'string', 'max:255'],
            'members.*.signature_base64' => ['required_with:members', 'string', 'min:50'],
            'members.*.selfie_base64' => ['nullable', 'string'],
        ], [
            'visitor_name.required' => 'Nama lengkap wajib diisi.',
            'institution.required' => 'Instansi / Asal wajib diisi.',
            'phone_number.required' => 'Nomor WhatsApp / HP wajib diisi.',
            'division_id.required' => 'Pilih divisi atau pihak yang dituju.',
            'division_id.exists' => 'Divisi yang dipilih tidak valid untuk lokasi ini.',
            'visit_zone.in' => 'Zona kunjungan yang dipilih tidak valid.',
            'purpose.required' => 'Keperluan kunjungan wajib diisi.',
            'signature_base64.required' => 'Tanda tangan digital wajib digoreskan pada kanvas.',
            'signature_base64.min' => 'Goresan tanda tangan tidak boleh kosong.',
            'members.*.name.required_with' => 'Nama setiap anggota rombongan wajib diisi.',
            'members.*.signature_base64.required_with' => 'Tanda tangan setiap anggota rombongan wajib digoreskan.',
        ]);

        // If the chosen division is "Lainnya", validate destination_person is provided
        $selectedDivision = Division::where('office_location_id', $location->id)
            ->find($validated['division_id']);
        if ($selectedDivision && str_contains(strtolower($selectedDivision->division_name), 'lainnya')) {
            $request->validate([
                'destination_person' => ['required', 'string', 'max:255'],
            ], [
                'destination_person.required' => 'Sebutkan nama orang atau pihak yang ingin Anda temui.',
            ]);
        }

        $ticketCode = Visit::generateTicketCode();

        // Primary visitor name and signature (leader / first member)
        $primaryName = ! empty($validated['members'][0]['name'])
            ? $validated['members'][0]['name']
            : $validated['visitor_name'];
        $primarySignature = ! empty($validated['members'][0]['signature_base64'])
            ? $validated['members'][0]['signature_base64']
            : $validated['signature_base64'];
        $primarySelfie = ! empty($validated['members'][0]['selfie_base64'])
            ? $validated['members'][0]['selfie_base64']
            : ($validated['selfie_base64'] ?? null);

        $visit = Visit::create([
            'office_location_id' => $location->id,
            'ticket_code' => $ticketCode,
            'visitor_name' => $primaryName,
            'institution' => $validated['institution'],
            'phone_number' => $validated['phone_number'],
            'division_id' => $validated['division_id'],
            'destination_person' => $request->input('destination_person'),
            'visit_zone' => $validated['visit_zone'] ?? 'hijau',
            'visitor_count' => $validated['visitor_count'],
            'purpose' => $validated['purpose'],
            'signature_base64' => $primarySignature,
            'selfie_base64' => $primarySelfie,
            'slot_time' => Carbon::now()->setTimezone('Asia/Makassar')->format('H:i').' WITA',
            'status' => 'checked_in',
            'check_in_time' => Carbon::now(), // Realtime timestamp
        ]);

        // Save individual group members
        if (! empty($validated['members']) && is_array($validated['members'])) {
            foreach ($validated['members'] as $index => $member) {
                VisitMember::create([
                    'visit_id' => $visit->id,
                    'name' => $member['name'],
                    'signature_base64' => $member['signature_base64'],
                    'selfie_base64' => $member['selfie_base64'] ?? ($index === 0 ? $primarySelfie : null),
                    'is_leader' => ($index === 0),
                ]);
            }
        } else {
            VisitMember::create([
                'visit_id' => $visit->id,
                'name' => $visit->visitor_name,
                'signature_base64' => $visit->signature_base64,
                'selfie_base64' => $visit->selfie_base64,
                'is_leader' => true,
            ]);
        }

        return redirect()->route('guest.ticket', $visit->ticket_code)
            ->with('success', 'Registrasi berhasil! Tiket kunjungan Anda telah dibuat.');
    }

    /**
     * Tiket Kunjungan Digital
     */
    public function showTicket(string $ticket_code): Response
    {
        $visit = Visit::with(['division', 'members', 'officeLocation'])->where('ticket_code', $ticket_code)->firstOrFail();
        $setting = SiteSetting::current();
        $location = $visit->officeLocation ?? OfficeLocation::headOffice();

        return Inertia::render('Guest/Ticket', [
            'visit' => $visit,
            'setting' => $setting,
            'location' => $location,
        ]);
    }

    /**
     * Halaman Check-Out Mandiri Tamu (Kantor Induk)
     */
    public function checkOutForm(Request $request): Response
    {
        return $this->renderCheckOut($request, OfficeLocation::headOffice());
    }

    /**
     * Halaman Check-Out Mandiri Tamu (Gardu Induk)
     */
    public function checkOutSubstationForm(Request $request, string $slug): Response
    {
        return $this->renderCheckOut($request, $this->resolveSubstation($slug));
    }

    private function renderCheckOut(Request $request, OfficeLocation $location): Response
    {
        $setting = SiteSetting::current();
        $ticketCode = $request->query('ticket', $request->query('ticket_code', ''));
        $visit = null;
        $error = null;

        if ($ticketCode) {
            $ticketCode = trim(strtoupper($ticketCode));
            $found = Visit::with(['division', 'members'])
                ->where('office_location_id', $location->id)
                ->where('ticket_code', $ticketCode)
                ->first();
            if ($found) {
                $visit = $found;
            } else {
                $error = "Kode ID Tiket '{$ticketCode}' tidak ditemukan pada lokasi {$location->name}.";
            }
        }

        return Inertia::render('Guest/CheckOut', [
            'setting' => $setting,
            'location' => $location,
            'visit' => $visit,
            'queryTicket' => $ticketCode,
            'searchError' => $error,
        ]);
    }

    /**
     * Proses Check-Out Mandiri Tamu (Kantor Induk)
     */
    public function processCheckOut(Request $request)
    {
        return $this->handleProcessCheckOut($request, OfficeLocation::headOffice());
    }

    /**
     * Proses Check-Out Mandiri Tamu (Gardu Induk)
     */
    public function processSubstationCheckOut(Request $request, string $slug)
    {
        return $this->handleProcessCheckOut($request, $this->resolveSubstation($slug));
    }

    private function handleProcessCheckOut(Request $request, OfficeLocation $location)
    {
        $validated = $request->validate([
            'ticket_code' => ['required', 'string'],
        ], [
            'ticket_code.required' => 'Kode tiket kunjungan wajib diisi.',
        ]);

        $ticketCode = trim(strtoupper($validated['ticket_code']));
        $visit = Visit::where('office_location_id', $location->id)
            ->where('ticket_code', $ticketCode)
            ->first();

        if (! $visit) {
            return back()->with('error', "Kode ID Tiket '{$ticketCode}' tidak ditemukan pada lokasi {$location->name}.");
        }

        if ($visit->status === 'checked_out') {
            return redirect()->route('guest.ticket', $visit->ticket_code)
                ->with('info', 'Kunjungan ini sudah berstatus Check-Out sebelumnya.');
        }

        $visit->update([
            'status' => 'checked_out',
            'check_out_time' => Carbon::now(),
        ]);

        return redirect()->route('guest.ticket', $visit->ticket_code)
            ->with('success', "Check-out berhasil! Kunjungan Anda di {$location->name} telah resmi selesai.");
    }

    /**
     * Cari E-Badge Tamu menggunakan Kode Tiket atau Nomor HP/WhatsApp (Kantor Induk)
     */
    public function findBadge(Request $request)
    {
        return $this->handleFindBadge($request, OfficeLocation::headOffice());
    }

    /**
     * Cari E-Badge Tamu menggunakan Kode Tiket atau Nomor HP/WhatsApp (Gardu Induk)
     */
    public function findSubstationBadge(Request $request, string $slug)
    {
        return $this->handleFindBadge($request, $this->resolveSubstation($slug));
    }

    private function handleFindBadge(Request $request, OfficeLocation $location)
    {
        $validated = $request->validate([
            'query' => ['required', 'string', 'min:3', 'max:50'],
        ], [
            'query.required' => 'Masukkan Nomor WhatsApp/HP atau Kode Tiket Anda.',
            'query.min' => 'Masukkan minimal 3 karakter untuk mencari E-Badge.',
        ]);

        $rawQuery = trim($validated['query']);
        $cleanCode = ltrim(strtoupper($rawQuery), '#');

        // 1. Prioritaskan pencarian langsung dengan Kode Tiket pada lokasi aktif
        $visit = Visit::where('office_location_id', $location->id)
            ->where('ticket_code', $cleanCode)
            ->first();

        // 2. Jika tidak ketemu, cari berdasarkan Nomor WhatsApp/HP (7 hari terakhir pada lokasi ini)
        if (! $visit) {
            $canonicalInput = $this->canonicalizePhone($rawQuery);

            if (strlen($canonicalInput) >= 6) {
                $recentVisits = Visit::where('office_location_id', $location->id)
                    ->where('check_in_time', '>=', Carbon::now()->subDays(7))
                    ->orderByRaw("CASE WHEN status = 'checked_in' THEN 0 ELSE 1 END")
                    ->orderBy('check_in_time', 'desc')
                    ->get(['id', 'ticket_code', 'phone_number', 'status', 'check_in_time']);

                $visit = $recentVisits->first(function (Visit $candidate) use ($canonicalInput) {
                    return $this->canonicalizePhone($candidate->phone_number) === $canonicalInput;
                });
            }
        }

        if (! $visit) {
            return back()->withErrors([
                'query' => "E-Badge tidak ditemukan di {$location->name}. Pastikan Nomor WhatsApp/HP atau Kode Tiket sesuai dengan data pendaftaran Anda.",
            ]);
        }

        return redirect()->route('guest.ticket', $visit->ticket_code);
    }

    /**
     * Kanonikalisasi format nomor telepon Indonesia (08..., +628..., 628...) agar konsisten saat dicocokkan.
     */
    private function canonicalizePhone(?string $phone): string
    {
        $digits = preg_replace('/\D+/', '', (string) $phone);

        if (str_starts_with($digits, '62')) {
            return substr($digits, 2);
        }

        if (str_starts_with($digits, '0')) {
            return substr($digits, 1);
        }

        return $digits;
    }
}
