<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\OfficeLocation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    private function resolveActiveSessionLabel(Request $request): ?string
    {
        $user = $request->user();
        if (! $user) {
            return null;
        }

        if ($user->isSuperAdmin()) {
            return "{$user->name} (Admin Master)";
        }

        $locName = $user->officeLocation?->name ?? 'Kantor Induk UPT Manado';

        return "{$user->name} ({$locName})";
    }

    /**
     * Login Portal Kantor Induk UPT Manado (/login).
     */
    public function create(Request $request): Response|RedirectResponse
    {
        $headOffice = OfficeLocation::headOffice();
        $user = $request->user();

        if ($user && ! $user->isSuperAdmin() && (int) $user->office_location_id === (int) $headOffice->id) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
            'portalMode' => 'head_office',
            'location' => $headOffice,
            'activeSessionLabel' => $this->resolveActiveSessionLabel($request),
        ]);
    }

    /**
     * Proses Login Kantor Induk UPT Manado.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $hadSession = $request->user() !== null;
        $headOffice = OfficeLocation::headOffice();
        $request->authenticateForPortal('head_office', $headOffice);

        $request->session()->regenerate();
        if ($hadSession) {
            $request->session()->forget('url.intended');
            return redirect(route('dashboard', absolute: false));
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * Login Portal Khusus Gardu Induk (/gi/{slug}/login).
     */
    public function createSubstation(Request $request, string $slug): Response|RedirectResponse
    {
        $location = OfficeLocation::active()
            ->substations()
            ->where('slug', $slug)
            ->firstOrFail();

        $user = $request->user();
        if ($user && ! $user->isSuperAdmin() && (int) $user->office_location_id === (int) $location->id) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('Auth/Login', [
            'canResetPassword' => false,
            'status' => session('status'),
            'portalMode' => 'substation',
            'location' => $location,
            'activeSessionLabel' => $this->resolveActiveSessionLabel($request),
        ]);
    }

    /**
     * Proses Login Khusus Gardu Induk (/gi/{slug}/login).
     */
    public function storeSubstation(LoginRequest $request, string $slug): RedirectResponse
    {
        $location = OfficeLocation::active()
            ->substations()
            ->where('slug', $slug)
            ->firstOrFail();

        $request->authenticateForPortal('substation', $location);

        $request->session()->regenerate();
        $request->session()->forget('url.intended');

        return redirect(route('dashboard', absolute: false));
    }

    /**
     * Login Portal Admin Master (/master/login).
     */
    public function createMaster(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        if ($user && $user->isSuperAdmin()) {
            return redirect()->route('admin.locations.index');
        }

        return Inertia::render('Auth/Login', [
            'canResetPassword' => false,
            'status' => session('status'),
            'portalMode' => 'master',
            'location' => null,
            'activeSessionLabel' => $this->resolveActiveSessionLabel($request),
        ]);
    }

    /**
     * Proses Login Portal Admin Master (/master/login).
     */
    public function storeMaster(LoginRequest $request): RedirectResponse
    {
        $request->authenticateForPortal('master');

        $request->session()->regenerate();
        $request->session()->forget('url.intended');

        return redirect(route('admin.locations.index', absolute: false));
    }

    /**
     * Destroy an authenticated session and return to the matching office/master portal.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $user = $request->user();
        $location = $user?->officeLocation;
        $isSuperAdmin = $user?->isSuperAdmin() ?? false;

        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        if ($isSuperAdmin) {
            return redirect()->route('master.login');
        }

        if ($location && ! $location->is_head_office) {
            return redirect()->route('guest.gi.welcome', $location->slug);
        }

        return redirect('/');
    }
}
