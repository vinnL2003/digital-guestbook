<?php

namespace App\Http\Controllers;

use App\Models\Division;
use App\Models\OfficeLocation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DivisionController extends Controller
{
    private function currentLocation(): OfficeLocation
    {
        return auth()->user()->resolvedOfficeLocation();
    }

    public function index(): Response|RedirectResponse
    {
        if (auth()->user()->isSuperAdmin()) {
            return redirect()->route('admin.locations.index');
        }

        $location = $this->currentLocation();
        $divisions = Division::where('office_location_id', $location->id)
            ->withCount('visits')
            ->orderBy('division_name')
            ->get();

        return Inertia::render('Admin/Divisions', [
            'divisions' => $divisions,
            'location' => $location,
        ]);
    }

    public function store(Request $request)
    {
        if (auth()->user()->isSuperAdmin()) {
            abort(403);
        }

        $location = $this->currentLocation();
        $validated = $request->validate([
            'division_name' => ['required', 'string', 'max:255'],
            'pic_name' => ['nullable', 'string', 'max:255'],
            'room_location' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
        ]);

        $validated['office_location_id'] = $location->id;
        Division::create($validated);

        return back()->with('success', 'Divisi baru berhasil ditambahkan.');
    }

    public function update(Request $request, Division $division)
    {
        if (auth()->user()->isSuperAdmin()) {
            abort(403);
        }

        if ($division->office_location_id !== $this->currentLocation()->id) {
            abort(403, 'Anda tidak berhak mengubah divisi dari lokasi kantor lain.');
        }

        $validated = $request->validate([
            'division_name' => ['required', 'string', 'max:255'],
            'pic_name' => ['nullable', 'string', 'max:255'],
            'room_location' => ['nullable', 'string', 'max:255'],
            'is_active' => ['boolean'],
        ]);

        $division->update($validated);

        return back()->with('success', 'Data divisi berhasil diperbarui.');
    }

    public function toggle(Division $division)
    {
        if (auth()->user()->isSuperAdmin()) {
            abort(403);
        }

        if ($division->office_location_id !== $this->currentLocation()->id) {
            abort(403, 'Anda tidak berhak mengubah status divisi dari lokasi kantor lain.');
        }

        $division->update(['is_active' => !$division->is_active]);

        $statusText = $division->is_active ? 'diaktifkan' : 'dinonaktifkan';
        return back()->with('success', "Divisi {$division->division_name} berhasil {$statusText}.");
    }

    public function destroy(Division $division)
    {
        if (auth()->user()->isSuperAdmin()) {
            abort(403);
        }

        if ($division->office_location_id !== $this->currentLocation()->id) {
            abort(403, 'Anda tidak berhak menghapus divisi dari lokasi kantor lain.');
        }

        $divisionName = $division->division_name;
        $division->delete();

        return back()->with('success', "Divisi {$divisionName} berhasil dihapus.");
    }
}
