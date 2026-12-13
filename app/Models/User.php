<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'office_location_id',
        'name',
        'email',
        'password',
        'role',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (User $user): void {
            if ($user->role !== 'super_admin' && is_null($user->office_location_id)) {
                $user->office_location_id = OfficeLocation::headOffice()->id;
            }
        });
    }

    public function officeLocation()
    {
        return $this->belongsTo(OfficeLocation::class);
    }

    public function resolvedOfficeLocation(): OfficeLocation
    {
        return $this->officeLocation ?? OfficeLocation::headOffice();
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isHeadOfficeAdmin(): bool
    {
        return $this->isAdmin() && $this->resolvedOfficeLocation()->is_head_office;
    }

    public function isOperator(): bool
    {
        return $this->role === 'operator' || $this->role === 'admin';
    }

    public function processedCheckOuts()
    {
        return $this->hasMany(Visit::class, 'checked_out_by');
    }
}
