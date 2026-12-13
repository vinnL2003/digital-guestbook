<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Division extends Model
{
    use HasFactory;

    protected $fillable = [
        'office_location_id',
        'division_name',
        'pic_name',
        'room_location',
        'is_active',
    ];

    protected static function booted(): void
    {
        static::creating(function (Division $division): void {
            if (is_null($division->office_location_id)) {
                $division->office_location_id = OfficeLocation::headOffice()->id;
            }
        });
    }

    public function officeLocation()
    {
        return $this->belongsTo(OfficeLocation::class);
    }

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function visits()
    {
        return $this->hasMany(Visit::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
