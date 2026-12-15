import React, { useState, FormEventHandler } from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { OfficeLocation } from '@/types';
import { 
    Mail, 
    Lock, 
    Eye, 
    EyeOff, 
    LogIn, 
    Zap, 
    ShieldCheck, 
    ArrowLeft, 
    CheckCircle2, 
    Loader2,
    AlertTriangle
} from 'lucide-react';

export default function Login({
    status,
    canResetPassword,
    portalMode = 'head_office',
    location = null,
    activeSessionLabel = null,
}: {
    status?: string;
    canResetPassword: boolean;
    portalMode?: 'head_office' | 'substation' | 'master';
    location?: OfficeLocation | null;
    activeSessionLabel?: string | null;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const [showPassword, setShowPassword] = useState(false);

    const isMasterPortal = portalMode === 'master';
    const isSubstationPortal = portalMode === 'substation' && Boolean(location);

    const portalPostRoute = isMasterPortal
        ? route('master.login.store')
        : isSubstationPortal && location
            ? route('gi.login.store', location.slug)
            : route('login');

    const backHomeHref = isMasterPortal
        ? route('guest.welcome')
        : isSubstationPortal && location
            ? route('guest.gi.welcome', location.slug)
            : route('guest.welcome');

    const portalBadgeLabel = isMasterPortal
        ? 'Portal Admin Master • Semua Kantor & ULTG'
        : isSubstationPortal && location
            ? `Portal Petugas & Admin • ${location.name}`
            : `Portal Petugas & Admin • ${location?.name || 'Kantor Induk UPT Manado'}`;

    const layoutSubtitle = isMasterPortal
        ? 'Administrator Master • UPT & ULTG'
        : isSubstationPortal && location
            ? (location.ultg && location.ultg !== location.name ? `${location.name} • ${location.ultg}` : location.name)
            : 'Unit Pelaksana Transmisi Manado';

    const portalTitle = isMasterPortal
        ? 'Masuk Admin Master'
        : isSubstationPortal && location
            ? `Masuk ${location.name}`
            : 'Masuk SINTESA';

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(portalPostRoute, {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout homeHref={backHomeHref} subtitle={layoutSubtitle} unitLogoUrl={location?.logo_url}>
            <Head title={`${portalTitle} - PT PLN (Persero) UPT Manado`} />

            {/* Header Content */}
            <div className="mb-6 text-center space-y-1.5">
                <div className="pb-1">
                    <span className="text-2xl font-black tracking-[0.08em] text-[#125D72] dark:text-[#EFE62F] block leading-none">
                        SINTESA
                    </span>
                    <span className="text-[10px] font-bold tracking-wider uppercase text-[#14A2BA] dark:text-[#E7F6F9]/80 block mt-1">
                        Sistem Informasi Tamu Elektronik &amp; Security Access
                    </span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE62F] text-[#125D72] border border-[#125D72]/15 dark:bg-[#14A2BA]/15 dark:border-[#14A2BA]/40 dark:text-[#E7F6F9] text-[11px] font-bold">
                    {isMasterPortal ? (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F]" />
                    ) : (
                        <Zap className="w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F] animate-pulse" />
                    )}
                    <span>{portalBadgeLabel}</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-[#125D72] dark:text-white tracking-tight">
                    {portalTitle}
                </h1>
                <p className="text-xs text-zinc-600 dark:text-[#E7F6F9]/75">
                    {isMasterPortal
                        ? 'Khusus pengelolaan daftar kantor UPT, ULTG, dan akun admin.'
                        : isSubstationPortal && location
                            ? `Gunakan akun Admin atau Operator resmi ${location.name}.`
                            : 'Silakan masukkan email dan kata sandi akun kantor Anda.'}
                </p>
            </div>

            {/* Active Session Notice if switching from another office/master */}
            {activeSessionLabel && (
                <div className="mb-4 p-3 rounded-xl bg-[#EFE62F]/30 dark:bg-amber-950/60 border border-[#EFE62F] dark:border-amber-500/40 text-[11px] text-[#125D72] dark:text-amber-200 flex items-start gap-2 leading-relaxed">
                    <AlertTriangle className="w-4 h-4 text-[#125D72] dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>
                        Saat ini browser masih masuk sebagai <strong>{activeSessionLabel}</strong>. Login di sini akan beralih ke dasbor portal ini.
                    </span>
                </div>
            )}

            {/* Status Alert */}
            {status && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-500/40 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{status}</span>
                </div>
            )}

            <form onSubmit={submit} className="space-y-4" autoComplete="off">
                {/* Email Input */}
                <div className="space-y-1.5">
                    <label 
                        htmlFor="email" 
                        className="block text-xs font-bold uppercase tracking-wider text-[#125D72] dark:text-[#E7F6F9]"
                    >
                        Email <span className="text-rose-500 dark:text-rose-400">*</span>
                    </label>

                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#14A2BA]">
                            <Mail className="w-4 h-4" />
                        </div>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            required
                            autoFocus
                            autoComplete="off"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="w-full pl-10 pr-4 py-3 min-h-[48px] rounded-xl bg-[#E7F6F9]/55 dark:bg-[#061E27] border border-[#D9D9D9] dark:border-[#125D72] focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-[#125D72] dark:text-white font-medium placeholder-zinc-400 dark:placeholder-[#D9D9D9]/45 text-base sm:text-sm transition-all shadow-inner"
                        />
                    </div>

                    {errors.email && (
                        <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-1 pl-1">
                            {errors.email}
                        </p>
                    )}
                </div>

                {/* Password Input */}
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <label 
                            htmlFor="password" 
                            className="block text-xs font-bold uppercase tracking-wider text-[#125D72] dark:text-[#E7F6F9]"
                        >
                            Kata Sandi <span className="text-rose-500 dark:text-rose-400">*</span>
                        </label>
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-xs text-[#14A2BA] hover:text-[#125D72] dark:hover:text-[#E7F6F9] font-medium hover:underline transition-colors"
                            >
                                Lupa sandi?
                            </Link>
                        )}
                    </div>

                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#14A2BA]">
                            <Lock className="w-4 h-4" />
                        </div>
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            required
                            autoComplete="new-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="w-full pl-10 pr-11 py-3 min-h-[48px] rounded-xl bg-[#E7F6F9]/55 dark:bg-[#061E27] border border-[#D9D9D9] dark:border-[#125D72] focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-[#125D72] dark:text-white font-medium placeholder-zinc-400 dark:placeholder-[#D9D9D9]/45 text-base sm:text-sm transition-all shadow-inner"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#14A2BA] hover:text-[#125D72] dark:hover:text-white transition-colors"
                            title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        >
                            {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                            ) : (
                                <Eye className="w-4 h-4" />
                            )}
                        </button>
                    </div>

                    {errors.password && (
                        <p className="text-xs font-medium text-rose-600 dark:text-rose-400 mt-1 pl-1">
                            {errors.password}
                        </p>
                    )}
                </div>

                {/* Remember Me */}
                <div className="pt-1 flex items-center justify-between">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="w-4 h-4 rounded border-[#D9D9D9] dark:border-[#125D72] bg-[#E7F6F9]/60 dark:bg-[#061E27] text-[#14A2BA] focus:ring-[#14A2BA]/30 focus:ring-offset-0 cursor-pointer"
                        />
                        <span className="text-xs text-zinc-600 dark:text-[#E7F6F9]/85 font-medium">
                            Ingat sesi saya di perangkat ini
                        </span>
                    </label>
                </div>

                {/* Submit Action Button */}
                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#125D72] via-[#14A2BA] to-[#125D72] hover:from-[#14A2BA] hover:to-[#125D72] text-white font-black text-sm tracking-wide shadow-xl shadow-[#125D72]/20 dark:shadow-[#14A2BA]/25 ring-2 ring-[#EFE62F]/50 dark:ring-[#14A2BA]/35 hover:scale-[1.01] active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin text-white" />
                                <span>Memverifikasi Kredensial...</span>
                            </>
                        ) : (
                            <>
                                <LogIn className="w-4 h-4 text-[#EFE62F]" />
                                <span>Masuk ke Dasbor Sistem</span>
                            </>
                        )}
                    </button>
                </div>

                {/* Quick Navigation Back to Welcome & Master Portal link */}
                <div className="pt-3 border-t border-[#D9D9D9] dark:border-[#125D72]/60 flex flex-col items-center gap-2 text-center">
                    <Link
                        href={backHomeHref}
                        className="inline-flex items-center gap-1.5 text-xs text-[#125D72] dark:text-[#E7F6F9]/80 hover:text-[#14A2BA] dark:hover:text-white font-medium transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>
                            {isSubstationPortal && location
                                ? `Kembali ke Halaman Tamu ${location.name}`
                                : 'Kembali ke Halaman Registrasi Tamu'}
                        </span>
                    </Link>

                    {!isMasterPortal && portalMode === 'head_office' && (
                        <Link
                            href={route('master.login')}
                            className="inline-flex items-center gap-1 text-[11px] text-[#125D72] dark:text-[#EFE62F]/85 hover:text-[#14A2BA] dark:hover:text-[#EFE62F] font-semibold transition-colors"
                        >
                            <ShieldCheck className="w-3 h-3" />
                            <span>Masuk sebagai Admin Master (Pengelola Kantor & ULTG)</span>
                        </Link>
                    )}

                    {isMasterPortal && (
                        <Link
                            href={route('login')}
                            className="text-[11px] text-[#14A2BA] hover:text-[#125D72] dark:hover:text-[#E7F6F9] font-medium transition-colors"
                        >
                            Masuk ke Portal Kantor Induk UPT Manado
                        </Link>
                    )}
                </div>
            </form>
        </GuestLayout>
    );
}
