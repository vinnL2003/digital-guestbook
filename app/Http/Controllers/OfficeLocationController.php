<?php

namespace App\Http\Controllers;

use App\Models\OfficeLocation;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class OfficeLocationController extends Controller
{
    private function ensureSuperAdmin(): void
    {
        $user = auth()->user();
        if (! $user || ! $user->isSuperAdmin()) {
            abort(403, 'Hanya Admin Master yang dapat mengelola Master Kantor & Gardu Induk.');
        }
    }

    public function index()
    {
        $this->ensureSuperAdmin();

        $locations = OfficeLocation::withCount([
            'users',
            'divisions',
            'visits',
            'visits as active_visits_count' => fn ($q) => $q->where('status', 'checked_in'),
        ])
            ->with(['users' => fn ($q) => $q->orderBy('role')->orderBy('name')])
            ->orderByDesc('is_head_office')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Locations', [
            'locations' => $locations,
            'ultgOptions' => OfficeLocation::ULTG_OPTIONS,
        ]);
    }

    public function store(Request $request)
    {
        $this->ensureSuperAdmin();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:100|alpha_dash|unique:office_locations,slug',
            'ultg' => ['nullable', 'string', Rule::in(OfficeLocation::ULTG_OPTIONS)],
            'address' => 'nullable|string|max:255',
            'contact_phone' => 'nullable|string|max:50',
            'welcome_title' => 'nullable|string|max:255',
            'welcome_subtitle' => 'nullable|string|max:1000',
            'announcement_text' => 'nullable|string|max:500',
            'logo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'seed_default_divisions' => 'boolean',
            'admin_name' => 'required|string|max:255',
            'admin_email' => 'required|email|max:255|unique:users,email',
            'admin_password' => 'required|string|min:6',
        ], [
            'ultg.in' => 'Pilihan ULTG tidak valid.',
            'logo.mimes' => 'Format logo harus PNG, JPG, WEBP, atau SVG.',
            'logo.max' => 'Ukuran file logo maksimal 2 MB.',
            'admin_name.required' => 'Nama lengkap Admin Kantor Gardu Induk wajib diisi.',
            'admin_email.required' => 'Email login Admin Kantor Gardu Induk wajib diisi.',
            'admin_email.unique' => 'Email Admin tersebut sudah terdaftar dalam sistem.',
            'admin_password.required' => 'Kata sandi Admin Kantor Gardu Induk wajib diisi.',
            'admin_password.min' => 'Kata sandi Admin minimal 6 karakter.',
        ]);

        $rawSlug = ($validated['slug'] ?? null) ?: Str::slug(preg_replace('/^gardu\s+induk\s+/i', '', $validated['name']) ?: $validated['name']);
        $slug = $rawSlug ?: 'gi-' . strtolower(Str::random(5));

        if (OfficeLocation::where('slug', $slug)->exists()) {
            $slug .= '-' . strtolower(Str::random(3));
        }

        $logoUrl = $request->hasFile('logo')
            ? OfficeLocation::storeLogoFile($request->file('logo'), $slug)
            : null;

        $location = DB::transaction(function () use ($validated, $slug, $logoUrl, $request) {
            $created = OfficeLocation::create([
                'name' => $validated['name'],
                'slug' => $slug,
                'ultg' => $validated['ultg'] ?? null,
                'address' => $validated['address'] ?? null,
                'contact_phone' => $validated['contact_phone'] ?? null,
                'welcome_title' => ($validated['welcome_title'] ?? null) ?: ('Buku Tamu Digital ' . $validated['name']),
                'welcome_subtitle' => ($validated['welcome_subtitle'] ?? null) ?: ('Silakan isi registrasi kunjungan dan patuhi prosedur keselamatan kerja (K3) sebelum memasuki area ' . $validated['name'] . '.'),
                'announcement_text' => $validated['announcement_text'] ?? null,
                'logo_url' => $logoUrl,
                'is_head_office' => false,
                'is_active' => true,
            ]);

            if ($request->boolean('seed_default_divisions', true)) {
                OfficeLocation::seedDefaultDivisionsFor($created);
            }

            User::create([
                'office_location_id' => $created->id,
                'name' => $validated['admin_name'],
                'email' => $validated['admin_email'],
                'password' => Hash::make($validated['admin_password']),
                'role' => 'admin',
                'is_active' => true,
            ]);

            return $created;
        });

        return back()->with('success', "Gardu Induk \"{$location->name}\" beserta akun Admin ({$validated['admin_email']}) berhasil ditambahkan.");
    }

    public function update(Request $request, OfficeLocation $location)
    {
        $this->ensureSuperAdmin();

        $rules = [
            'name' => 'required|string|max:255',
            'address' => 'nullable|string|max:255',
            'contact_phone' => 'nullable|string|max:50',
            'welcome_title' => 'nullable|string|max:255',
            'welcome_subtitle' => 'nullable|string|max:1000',
            'announcement_text' => 'nullable|string|max:500',
            'logo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
        ];

        if (! $location->is_head_office) {
            $rules['slug'] = [
                'required',
                'string',
                'max:100',
                'alpha_dash',
                Rule::unique('office_locations', 'slug')->ignore($location->id),
            ];
            $rules['ultg'] = ['nullable', 'string', Rule::in(OfficeLocation::ULTG_OPTIONS)];
        }

        $validated = $request->validate($rules, [
            'ultg.in' => 'Pilihan ULTG tidak valid.',
            'logo.mimes' => 'Format logo harus PNG, JPG, WEBP, atau SVG.',
            'logo.max' => 'Ukuran file logo maksimal 2 MB.',
        ]);

        unset($validated['logo'], $validated['remove_logo']);

        if ($request->boolean('remove_logo')) {
            OfficeLocation::deleteStoredLogo($location->logo_url);
            $validated['logo_url'] = null;
        } elseif ($request->hasFile('logo')) {
            OfficeLocation::deleteStoredLogo($location->logo_url);
            $validated['logo_url'] = OfficeLocation::storeLogoFile(
                $request->file('logo'),
                $validated['slug'] ?? $location->slug
            );
        }

        $location->update($validated);

        if ($location->is_head_office) {
            SiteSetting::current()->update([
                'organization_name' => $validated['name'],
                'welcome_title' => $validated['welcome_title'] ?? $location->welcome_title,
                'welcome_subtitle' => $validated['welcome_subtitle'] ?? $location->welcome_subtitle,
                'announcement_text' => $validated['announcement_text'] ?? null,
            ]);
        }

        return back()->with('success', "Info detail \"{$location->name}\" berhasil diperbarui.");
    }

    public function toggle(OfficeLocation $location)
    {
        $this->ensureSuperAdmin();

        if ($location->is_head_office) {
            return back()->with('error', 'Kantor Induk UPT Manado tidak dapat dinonaktifkan.');
        }

        $location->update([
            'is_active' => ! $location->is_active,
        ]);

        return back()->with('success', 'Status lokasi berhasil diubah.');
    }

    public function destroy(OfficeLocation $location)
    {
        $this->ensureSuperAdmin();

        if ($location->is_head_office) {
            return back()->with('error', 'Kantor Induk UPT Manado tidak dapat dihapus.');
        }

        if ($location->visits()->exists()) {
            return back()->with('error', 'Gardu Induk yang sudah memiliki riwayat kunjungan tidak dapat dihapus. Nonaktifkan saja.');
        }

        OfficeLocation::deleteStoredLogo($location->logo_url);
        $location->users()->delete();
        $location->divisions()->delete();
        $location->delete();

        return back()->with('success', "Gardu Induk \"{$location->name}\" berhasil dihapus.");
    }

    public function storeUser(Request $request, OfficeLocation $location)
    {
        $this->ensureSuperAdmin();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:admin,operator',
        ]);

        User::create([
            'office_location_id' => $location->id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'is_active' => true,
        ]);

        return back()->with('success', "Akun untuk {$location->name} berhasil ditambahkan.");
    }

    public function toggleUser(OfficeLocation $location, User $user)
    {
        $this->ensureSuperAdmin();

        if ($user->office_location_id !== $location->id) {
            abort(403);
        }

        if ($user->id === auth()->id()) {
            return back()->with('error', 'Anda tidak dapat menonaktifkan akun Anda sendiri.');
        }

        $user->update(['is_active' => ! $user->is_active]);

        return back()->with('success', 'Status akun berhasil diubah.');
    }

    public function destroyUser(OfficeLocation $location, User $user)
    {
        $this->ensureSuperAdmin();

        if ($user->office_location_id !== $location->id) {
            abort(403);
        }

        if ($user->id === auth()->id()) {
            return back()->with('error', 'Anda tidak dapat menghapus akun Anda sendiri.');
        }

        $user->delete();

        return back()->with('success', 'Akun berhasil dihapus.');
    }
}
