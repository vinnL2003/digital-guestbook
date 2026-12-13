<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class OfficeLocation extends Model
{
    use HasFactory;

    public const ULTG_OPTIONS = [
        'ULTG Lopana',
        'ULTG Sawangan',
        'ULTG Kotamobagu',
        'ULTG Gorontalo',
    ];

    protected $fillable = [
        'name',
        'slug',
        'ultg',
        'address',
        'contact_phone',
        'welcome_title',
        'welcome_subtitle',
        'announcement_text',
        'logo_url',
        'is_head_office',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_head_office' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function divisions(): HasMany
    {
        return $this->hasMany(Division::class);
    }

    public function visits(): HasMany
    {
        return $this->hasMany(Visit::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeSubstations(Builder $query): Builder
    {
        return $query->where('is_head_office', false);
    }

    public static function headOffice(): self
    {
        return static::firstOrCreate(
            ['is_head_office' => true],
            [
                'name' => 'Kantor Induk UPT Manado',
                'slug' => 'upt-manado',
                'address' => 'Jl. Tompakwa No.1, Bumi Nyiur, Kec. Wanea, Kota Manado, Sulawesi Utara 95117',
                'welcome_title' => 'Buku Tamu Digital UPT Manado',
                'welcome_subtitle' => 'Silakan isi registrasi kunjungan sebelum memasuki area kerja kantor induk PT PLN (Persero) UPT Manado.',
                'is_active' => true,
            ]
        );
    }

    public static function seedDefaultDivisionsFor(self $location): void
    {
        if ($location->divisions()->exists()) {
            return;
        }

        $defaults = [
            [
                'division_name' => 'Ruang Kontrol / Operator GI',
                'pic_name' => 'Operator Piket ' . $location->name,
                'room_location' => 'Gedung Kontrol Utama',
                'is_active' => true,
            ],
            [
                'division_name' => 'Ruang Supervisor / Koordinator GI',
                'pic_name' => 'Supervisor ' . $location->name,
                'room_location' => 'Kantor Administrasi GI',
                'is_active' => true,
            ],
            [
                'division_name' => 'Area Switchyard 150kV / 70kV',
                'pic_name' => 'Penanggung Jawab K3 & Pemeliharaan',
                'room_location' => 'Area Tegangan Tinggi (Switchyard)',
                'is_active' => true,
            ],
            [
                'division_name' => 'Pos Keamanan / Security GI',
                'pic_name' => 'Komandan Regu Keamanan GI',
                'room_location' => 'Pos Gerbang Utama',
                'is_active' => true,
            ],
            [
                'division_name' => 'Lainnya: (Menemui Seseorang / Isi Sendiri)',
                'pic_name' => 'Isi Manual di Formulir',
                'room_location' => 'Area ' . $location->name,
                'is_active' => true,
            ],
        ];

        foreach ($defaults as $division) {
            $location->divisions()->create($division);
        }
    }

    public function welcomePath(): string
    {
        return $this->is_head_office ? '/' : "/gi-{$this->slug}";
    }

    public function checkInPath(): string
    {
        return $this->is_head_office ? '/check-in' : "/gi-{$this->slug}/check-in";
    }

    public function checkOutPath(): string
    {
        return $this->is_head_office ? '/check-out' : "/gi-{$this->slug}/check-out";
    }

    public function loginPath(): string
    {
        return $this->is_head_office ? '/login' : "/gi-{$this->slug}/login";
    }

    public function resolvedLogoUrl(): string
    {
        return $this->logo_url ?: '/images/Logo_UPT_Manado.png';
    }

    public static function storeLogoFile(UploadedFile $file, string $slug): string
    {
        $dir = public_path('uploads/office-logos');
        if (! File::exists($dir)) {
            File::makeDirectory($dir, 0755, true);
        }

        $ext = strtolower($file->getClientOriginalExtension() ?: $file->extension() ?: 'png');
        $safeSlug = Str::slug($slug) ?: 'kantor';
        $filename = $safeSlug . '-' . time() . '-' . Str::random(5) . '.' . $ext;
        $file->move($dir, $filename);

        return '/uploads/office-logos/' . $filename;
    }

    public static function deleteStoredLogo(?string $logoUrl): void
    {
        if (! $logoUrl || ! str_starts_with($logoUrl, '/uploads/office-logos/')) {
            return;
        }

        $fullPath = public_path(ltrim($logoUrl, '/'));
        if (File::exists($fullPath)) {
            File::delete($fullPath);
        }
    }
}
