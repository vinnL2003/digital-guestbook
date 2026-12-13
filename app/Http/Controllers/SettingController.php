<?php

namespace App\Http\Controllers;

use App\Models\OfficeLocation;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    private function currentLocation(): OfficeLocation
    {
        return auth()->user()->resolvedOfficeLocation();
    }

    private function ensureOfficeAdmin(): void
    {
        $user = auth()->user();
        if (! $user || ! $user->isAdmin()) {
            abort(403, 'Hanya Admin Kantor yang dapat mengakses pengaturan ini.');
        }
    }

    public function index(): Response|RedirectResponse
    {
        if (auth()->user()->isSuperAdmin()) {
            return redirect()->route('admin.locations.index');
        }

        $this->ensureOfficeAdmin();

        $location = $this->currentLocation();
        $setting = SiteSetting::current();
        $users = User::where('office_location_id', $location->id)
            ->latest()
            ->get();

        return Inertia::render('Admin/Settings', [
            'setting' => $setting,
            'location' => $location,
            'users' => $users,
        ]);
    }

    public function update(Request $request)
    {
        $this->ensureOfficeAdmin();

        $location = $this->currentLocation();

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'organization_name' => ['sometimes', 'required', 'string', 'max:255'],
            'welcome_title' => ['sometimes', 'required', 'string', 'max:255'],
            'welcome_subtitle' => ['nullable', 'string', 'max:1000'],
            'announcement_text' => ['nullable', 'string', 'max:500'],
            'address' => ['nullable', 'string', 'max:255'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'logo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
            'security_induction_title' => ['nullable', 'string', 'max:255'],
            'security_induction_content' => ['nullable', 'string'],
            'is_security_induction_active' => ['nullable', 'boolean'],
        ], [
            'logo.mimes' => 'Format logo harus PNG, JPG, WEBP, atau SVG.',
            'logo.max' => 'Ukuran file logo maksimal 2 MB.',
        ]);

        $officeUpdates = [];
        if (array_key_exists('name', $validated)) {
            $officeUpdates['name'] = $validated['name'];
        } elseif ($location->is_head_office && array_key_exists('organization_name', $validated)) {
            $officeUpdates['name'] = $validated['organization_name'];
        }

        foreach (['welcome_title', 'welcome_subtitle', 'announcement_text', 'address', 'contact_phone'] as $field) {
            if (array_key_exists($field, $validated)) {
                $officeUpdates[$field] = $validated[$field];
            }
        }

        if ($request->boolean('remove_logo')) {
            OfficeLocation::deleteStoredLogo($location->logo_url);
            $officeUpdates['logo_url'] = null;
        } elseif ($request->hasFile('logo')) {
            OfficeLocation::deleteStoredLogo($location->logo_url);
            $officeUpdates['logo_url'] = OfficeLocation::storeLogoFile(
                $request->file('logo'),
                $location->slug
            );
        }

        if (! empty($officeUpdates)) {
            $location->update($officeUpdates);
        }

        if ($location->is_head_office) {
            $siteUpdates = [];
            if (array_key_exists('name', $validated)) {
                $siteUpdates['organization_name'] = $validated['name'];
            } elseif (array_key_exists('organization_name', $validated)) {
                $siteUpdates['organization_name'] = $validated['organization_name'];
            }

            foreach (['welcome_title', 'welcome_subtitle', 'announcement_text', 'security_induction_title', 'security_induction_content'] as $field) {
                if (array_key_exists($field, $validated)) {
                    $siteUpdates[$field] = $validated[$field];
                }
            }

            if ($request->has('is_security_induction_active')) {
                $siteUpdates['is_security_induction_active'] = $request->boolean('is_security_induction_active');
            }

            if (! empty($siteUpdates)) {
                SiteSetting::current()->update($siteUpdates);
            }
        }

        $location->refresh();

        return back()->with('success', "Info detail {$location->name} berhasil disimpan.");
    }

    public function resetInduction()
    {
        $this->ensureOfficeAdmin();

        if (! $this->currentLocation()->is_head_office) {
            abort(403, 'Hanya Admin Kantor Induk UPT Manado yang dapat mengubah standar Security Induction.');
        }

        $setting = SiteSetting::current();
        $setting->update([
            'security_induction_title' => 'Security Induction PT PLN (Persero) UPT Manado',
            'security_induction_content' => SiteSetting::defaultSecurityInductionContent(),
            'is_security_induction_active' => true,
        ]);

        return back()->with('success', 'Ketentuan Security Induction berhasil dikembalikan ke standar resmi PLN UPT Manado.');
    }

    public function storeUser(Request $request)
    {
        $this->ensureOfficeAdmin();

        $location = $this->currentLocation();
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(['admin', 'operator'])],
        ]);

        User::create([
            'office_location_id' => $location->id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'is_active' => true,
        ]);

        return back()->with('success', "Akun {$validated['name']} untuk {$location->name} berhasil dibuat.");
    }

    public function toggleUser(User $user)
    {
        $this->ensureOfficeAdmin();

        if ($user->office_location_id !== $this->currentLocation()->id) {
            abort(403, 'Anda tidak berhak mengubah akun dari lokasi kantor lain.');
        }

        if ($user->id === auth()->id()) {
            return back()->with('error', 'Anda tidak dapat menonaktifkan akun sendiri.');
        }

        $user->update(['is_active' => !$user->is_active]);

        $statusText = $user->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "Akun {$user->name} berhasil {$statusText}.");
    }

    public function destroyUser(User $user)
    {
        $this->ensureOfficeAdmin();

        if ($user->office_location_id !== $this->currentLocation()->id) {
            abort(403, 'Anda tidak berhak menghapus akun dari lokasi kantor lain.');
        }

        if ($user->id === auth()->id()) {
            return back()->with('error', 'Anda tidak dapat menghapus akun sendiri.');
        }

        $userName = $user->name;
        $user->delete();

        return back()->with('success', "Akun {$userName} berhasil dihapus.");
    }
}
