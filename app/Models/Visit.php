<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Visit extends Model
{
    use HasFactory;

    protected $fillable = [
        'office_location_id',
        'ticket_code',
        'visitor_name',
        'institution',
        'phone_number',
        'division_id',
        'destination_person',
        'visit_zone',
        'visitor_count',
        'purpose',
        'signature_base64',
        'selfie_base64',
        'status',
        'check_in_time',
        'slot_time',
        'check_out_time',
        'checked_out_by',
    ];

    protected static function booted(): void
    {
        static::creating(function (Visit $visit): void {
            if (is_null($visit->office_location_id)) {
                $divisionLocationId = $visit->division_id
                    ? Division::where('id', $visit->division_id)->value('office_location_id')
                    : null;

                $visit->office_location_id = $divisionLocationId ?? OfficeLocation::headOffice()->id;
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
            'check_in_time' => 'datetime',
            'check_out_time' => 'datetime',
            'visitor_count' => 'integer',
        ];
    }

    public function division()
    {
        return $this->belongsTo(Division::class);
    }

    public function members()
    {
        return $this->hasMany(VisitMember::class)->orderBy('is_leader', 'desc')->orderBy('id', 'asc');
    }

    public function checkedOutByUser()
    {
        return $this->belongsTo(User::class, 'checked_out_by');
    }

    public static function generateTicketCode(): string
    {
        do {
            $code = 'VST-' . strtoupper(substr(uniqid(), -6));
        } while (self::where('ticket_code', $code)->exists());

        return $code;
    }
}
