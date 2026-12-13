<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DivisionController;
use App\Http\Controllers\GuestController;
use App\Http\Controllers\OfficeLocationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SettingController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes - Sistem Manajemen Buku Tamu Digital
|--------------------------------------------------------------------------
*/

// Antarmuka Publik (Tamu & Registrasi) - Kantor Induk UPT Manado
Route::get('/', [GuestController::class, 'welcome'])->name('guest.welcome');
Route::get('/check-in', [GuestController::class, 'checkInForm'])->name('guest.check-in');
Route::post('/check-in', [GuestController::class, 'storeCheckIn'])->name('guest.check-in.store');
Route::get('/check-out', [GuestController::class, 'checkOutForm'])->name('guest.check-out');
Route::post('/check-out', [GuestController::class, 'processCheckOut'])->name('guest.check-out.process');
Route::get('/ticket/{ticket_code}', [GuestController::class, 'showTicket'])->name('guest.ticket');
Route::post('/find-badge', [GuestController::class, 'findBadge'])->name('guest.find-badge');

// Antarmuka Publik Khusus Gardu Induk (GI) + Portal Login Terisolasi GI
Route::prefix('/gi-{slug}')->where(['slug' => '[a-z0-9-_]+'])->group(function () {
    Route::get('/', [GuestController::class, 'welcomeSubstation'])->name('guest.gi.welcome');
    Route::get('/check-in', [GuestController::class, 'checkInSubstationForm'])->name('guest.gi.check-in');
    Route::post('/check-in', [GuestController::class, 'storeSubstationCheckIn'])->name('guest.gi.check-in.store');
    Route::get('/check-out', [GuestController::class, 'checkOutSubstationForm'])->name('guest.gi.check-out');
    Route::post('/check-out', [GuestController::class, 'processSubstationCheckOut'])->name('guest.gi.check-out.process');
    Route::post('/find-badge', [GuestController::class, 'findSubstationBadge'])->name('guest.gi.find-badge');

    Route::get('/login', [AuthenticatedSessionController::class, 'createSubstation'])->name('gi.login');
    Route::post('/login', [AuthenticatedSessionController::class, 'storeSubstation'])->name('gi.login.store');
});

// Dasbor Operator & Admin (Dilindungi Autentikasi)
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/admin/sync-status', [DashboardController::class, 'syncStatus'])->name('admin.sync-status');
    Route::get('/admin/qr-poster', [DashboardController::class, 'qrPoster'])->name('admin.qr-poster');
    Route::post('/visits/{visit}/check-out', [DashboardController::class, 'checkOut'])->name('visits.checkout');
    Route::delete('/visits/{visit}', [DashboardController::class, 'destroy'])->name('visits.destroy');

    // Master Data Divisi
    Route::get('/admin/divisions', [DivisionController::class, 'index'])->name('admin.divisions.index');
    Route::post('/admin/divisions', [DivisionController::class, 'store'])->name('admin.divisions.store');
    Route::put('/admin/divisions/{division}', [DivisionController::class, 'update'])->name('admin.divisions.update');
    Route::patch('/admin/divisions/{division}/toggle', [DivisionController::class, 'toggle'])->name('admin.divisions.toggle');
    Route::delete('/admin/divisions/{division}', [DivisionController::class, 'destroy'])->name('admin.divisions.destroy');

    // CMS & Akun Pengguna
    Route::get('/admin/settings', [SettingController::class, 'index'])->name('admin.settings.index');
    Route::post('/admin/settings', [SettingController::class, 'update'])->name('admin.settings.update');
    Route::post('/admin/settings/reset-induction', [SettingController::class, 'resetInduction'])->name('admin.settings.reset-induction');
    Route::post('/admin/users', [SettingController::class, 'storeUser'])->name('admin.users.store');
    Route::patch('/admin/users/{user}/toggle', [SettingController::class, 'toggleUser'])->name('admin.users.toggle');
    Route::delete('/admin/users/{user}', [SettingController::class, 'destroyUser'])->name('admin.users.destroy');

    // Master Data Gardu Induk (Khusus Admin Kantor Induk)
    Route::get('/admin/locations', [OfficeLocationController::class, 'index'])->name('admin.locations.index');
    Route::post('/admin/locations', [OfficeLocationController::class, 'store'])->name('admin.locations.store');
    Route::put('/admin/locations/{location}', [OfficeLocationController::class, 'update'])->name('admin.locations.update');
    Route::patch('/admin/locations/{location}/toggle', [OfficeLocationController::class, 'toggle'])->name('admin.locations.toggle');
    Route::delete('/admin/locations/{location}', [OfficeLocationController::class, 'destroy'])->name('admin.locations.destroy');
    Route::post('/admin/locations/{location}/users', [OfficeLocationController::class, 'storeUser'])->name('admin.locations.users.store');
    Route::patch('/admin/locations/{location}/users/{user}/toggle', [OfficeLocationController::class, 'toggleUser'])->name('admin.locations.users.toggle');
    Route::delete('/admin/locations/{location}/users/{user}', [OfficeLocationController::class, 'destroyUser'])->name('admin.locations.users.destroy');

    // Profil Akun
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
