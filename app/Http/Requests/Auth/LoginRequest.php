<?php

namespace App\Http\Requests\Auth;

use App\Models\OfficeLocation;
use App\Models\User;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * Attempt to authenticate the request's credentials.
     *
     * @throws ValidationException
     */
    public function authenticate(): void
    {
        $this->authenticateForPortal('head_office', OfficeLocation::headOffice());
    }

    /**
     * Authenticate credentials strictly for a specific login portal
     * ('head_office', 'substation', or 'master').
     *
     * @throws ValidationException
     */
    public function authenticateForPortal(string $portalMode = 'head_office', ?OfficeLocation $targetLocation = null): User
    {
        $this->ensureIsNotRateLimited();

        $email = $this->string('email')->toString();
        $password = $this->string('password')->toString();

        $candidate = User::with('officeLocation')
            ->where('email', $email)
            ->first();

        if (! $candidate || ! Hash::check($password, $candidate->password)) {
            RateLimiter::hit($this->throttleKey());

            throw ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        if ($candidate->is_active === false) {
            throw ValidationException::withMessages([
                'email' => 'Akun Anda sedang dinonaktifkan. Hubungi Administrator.',
            ]);
        }

        if ($portalMode === 'master') {
            if (! $candidate->isSuperAdmin()) {
                throw ValidationException::withMessages([
                    'email' => 'Portal ini khusus untuk Admin Master. Silakan masuk melalui halaman login kantor masing-masing.',
                ]);
            }
        } elseif ($portalMode === 'head_office') {
            $headOffice = $targetLocation ?? OfficeLocation::headOffice();

            if ($candidate->isSuperAdmin()) {
                throw ValidationException::withMessages([
                    'email' => 'Akun Admin Master hanya dapat masuk melalui Portal Admin Master (/master/login).',
                ]);
            }

            if ((int) $candidate->office_location_id !== (int) $headOffice->id) {
                $userLoc = $candidate->officeLocation;
                $locName = $userLoc?->name ?? 'Unit ULTG';
                $hint = $userLoc?->slug ? " (/ultg-{$userLoc->slug}/login)." : '.';

                throw ValidationException::withMessages([
                    'email' => "Akun ini terdaftar pada {$locName}. Silakan masuk melalui halaman login {$locName}{$hint}",
                ]);
            }
        } elseif ($portalMode === 'substation' && $targetLocation) {
            if ($candidate->isSuperAdmin() || (int) $candidate->office_location_id !== (int) $targetLocation->id) {
                throw ValidationException::withMessages([
                    'email' => "Akun ini tidak terdaftar pada {$targetLocation->name}. Gunakan akun resmi Admin/Operator {$targetLocation->name}.",
                ]);
            }
        }

        if (! $candidate->isSuperAdmin()) {
            $location = $candidate->officeLocation;
            if ($location && $location->is_active === false) {
                throw ValidationException::withMessages([
                    'email' => 'Kantor / Gardu Induk untuk akun ini sedang dinonaktifkan.',
                ]);
            }
        }

        RateLimiter::clear($this->throttleKey());
        Auth::guard('web')->login($candidate, $this->boolean('remember'));

        return $candidate;
    }

    /**
     * Ensure the login request is not rate limited.
     *
     * @throws ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), 5)) {
            return;
        }

        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'email' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    /**
     * Get the rate limiting throttle key for the request.
     */
    public function throttleKey(): string
    {
        return Str::transliterate(Str::lower($this->string('email')).'|'.$this->ip());
    }
}
