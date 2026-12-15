import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { OfficeLocation, SiteSetting, Visit } from '@/types';
import { getVisitZone } from '@/lib/zones';
import PlnBrandHeader from '@/Components/PlnBrandHeader';
import PageReveal from '@/Components/PageReveal';
import { ThemeToggleButton } from '@/lib/theme';
import { 
    ArrowLeft, 
    Search, 
    CheckCircle2, 
    AlertCircle, 
    Clock, 
    Calendar, 
    User, 
    Users, 
    Briefcase, 
    Building2, 
    LogOut, 
    ShieldCheck, 
    Zap, 
    Star, 
    ExternalLink,
    Check
} from 'lucide-react';

interface CheckOutProps {
    setting: SiteSetting;
    location?: OfficeLocation;
    visit: Visit | null;
    queryTicket?: string;
    searchError?: string | null;
}

export default function CheckOut({ setting, location, visit, queryTicket = '', searchError = null }: CheckOutProps) {
    const isSubstation = Boolean(location && !location.is_head_office);
    const locationTitle = isSubstation && location ? location.name : 'PT PLN (Persero) UPT Manado';
    const headerSubtitle = isSubstation && location
        ? (location.ultg && location.ultg !== location.name ? `${location.name} • ${location.ultg}` : location.name)
        : 'Unit Pelaksana Transmisi Manado';
    const welcomeHref = isSubstation && location ? route('guest.gi.welcome', location.slug) : route('guest.welcome');
    const checkOutHref = isSubstation && location ? route('guest.gi.check-out', location.slug) : route('guest.check-out');
    const checkOutProcessHref = isSubstation && location ? route('guest.gi.check-out.process', location.slug) : route('guest.check-out.process');
    const [inputTicket, setInputTicket] = useState<string>(queryTicket || '');
    const [currentTime, setCurrentTime] = useState<string>('');
    const [rating, setRating] = useState<number>(5);

    // Live Clock WITA
    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString('id-ID', {
                timeZone: 'Asia/Makassar',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            }) + ' WITA');
        };
        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    const todayFormatted = new Date().toLocaleDateString('id-ID', {
        timeZone: 'Asia/Makassar',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    // Handle Search Ticket Code
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputTicket.trim()) return;
        router.get(checkOutHref, { ticket: inputTicket.trim().toUpperCase() }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Calculate Duration
    const calculateDuration = (checkInTime: string) => {
        const inTime = new Date(checkInTime).getTime();
        const nowTime = new Date().getTime();
        const diffMs = Math.max(0, nowTime - inTime);
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;

        if (hours > 0) {
            return `${hours} Jam ${mins} Menit`;
        }
        return `${Math.max(1, mins)} Menit`;
    };

    // Form to Process Check-Out
    const [processing, setProcessing] = useState(false);

    const handleConfirmCheckOut = () => {
        if (!visit) return;
        setProcessing(true);
        router.post(checkOutProcessHref, {
            ticket_code: visit.ticket_code,
        }, {
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <>
            <Head title={`SINTESA: Check-Out Mandiri - ${locationTitle}`} />

            <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#E7F6F9] dark:bg-[#082732] text-[#125D72] dark:text-[#E7F6F9] flex flex-col relative selection:bg-[#14A2BA] selection:text-white pb-20 transition-colors duration-300">
                {/* PLN Palette Top Gradient Ribbon */}
                <div className="h-1.5 w-full pln-ribbon-flow relative z-20" />

                {/* Background Effects (Strictly clipped inside container) */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#D7F0F6] via-[#E7F6F9] to-white/80 dark:opacity-0" />

                    {/* Dot background */}
                    <div 
                        className="absolute inset-0 opacity-45 dark:opacity-20"
                        style={{
                            backgroundImage: `radial-gradient(rgba(18, 93, 114, 0.35) 1px, transparent 1px)`,
                            backgroundSize: '24px 24px',
                        }}
                    />

                    {/* Soft ambient glowing electrical orbs (GPU-friendly on mobile) */}
                    <div className="absolute top-1/4 right-1/4 w-64 h-64 sm:w-[450px] sm:h-[450px] rounded-full bg-[#14A2BA]/20 dark:bg-[#14A2BA]/15 blur-[72px] sm:blur-[130px] transform-gpu" />
                    <div className="absolute bottom-10 left-10 w-60 h-60 sm:w-[400px] sm:h-[400px] rounded-full bg-[#EFE62F]/35 dark:bg-[#EFE62F]/10 blur-[72px] sm:blur-[130px] transform-gpu" />
                </div>

                {/* Header */}
                <header className="animate-pln-header-down relative z-10 border-b-2 border-[#14A2BA]/30 dark:border-[#14A2BA]/25 bg-white/95 dark:bg-[#082732]/90 backdrop-blur-md px-3.5 sm:px-6 py-3 shadow-sm">
                    <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
                        <Link
                            href={welcomeHref}
                            className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-[#125D72] dark:text-[#E7F6F9] hover:text-[#14A2BA] dark:hover:text-white transition-all active:scale-95 py-2 px-2.5 sm:px-3 rounded-xl bg-[#E7F6F9]/70 hover:bg-[#E7F6F9] dark:bg-transparent dark:hover:bg-[#125D72]/60 border border-[#D9D9D9] dark:border-[#125D72] shrink-0"
                        >
                            <ArrowLeft className="w-4 h-4 shrink-0" />
                            <span>Kembali<span className="hidden sm:inline"> ke Sambutan</span></span>
                        </Link>

                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <PlnBrandHeader
                                size="sm"
                                showTitle={true}
                                subtitle={headerSubtitle}
                                unitLogoUrl={location?.logo_url}
                                variant="auto"
                            />
                            <ThemeToggleButton compact />
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="relative z-10 flex-1 py-8 sm:py-12 px-4 sm:px-6">
                    <div className="max-w-xl mx-auto space-y-6">

                        {/* Title Card */}
                        <PageReveal delay={80} className="text-center space-y-2">
                            <div className="inline-flex flex-wrap items-center justify-center gap-2 mb-1">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#125D72] text-[#EFE62F] dark:bg-[#EFE62F] dark:text-[#125D72] text-xs font-black tracking-wider uppercase shadow-sm">
                                    <span>SINTESA</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE62F] text-[#125D72] dark:bg-[#EFE62F]/15 dark:text-[#EFE62F] border border-[#EFE62F] dark:border-[#EFE62F]/35 text-xs font-extrabold shadow-sm">
                                    <LogOut className="w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F]" />
                                    <span>Pos Keamanan • Check-Out Mandiri</span>
                                </span>
                            </div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#14A2BA] dark:text-[#EFE62F]/85">
                                Sistem Informasi Tamu Elektronik &amp; Security Access
                            </p>
                            <h1 className="text-2xl sm:text-3xl font-black text-[#125D72] dark:text-white tracking-tight">
                                Check-Out Kunjungan Tamu
                            </h1>
                            <p className="text-xs sm:text-sm text-zinc-600 dark:text-[#E7F6F9]/75 max-w-md mx-auto">
                                Masukkan Kode ID Tiket dari E-Badge Anda untuk mengakhiri kunjungan dan verifikasi izin keluar di pos security.
                            </p>

                            {/* Realtime Timestamp Badge */}
                            <div className="pt-1 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#0B3543]/85 border border-[#D9D9D9] dark:border-[#125D72] text-xs font-medium text-[#125D72] dark:text-[#E7F6F9] shadow-sm">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                <span className="text-zinc-500 dark:text-[#E7F6F9]/80">Waktu Keluar Real-Time:</span>
                                <span className="font-mono font-bold text-[#125D72] dark:text-white">{currentTime || '...'}</span>
                                <span className="text-[#14A2BA] hidden sm:inline">• {todayFormatted}</span>
                            </div>
                        </PageReveal>

                        {/* Search Ticket Input Box */}
                        <PageReveal delay={180} className="bg-white dark:bg-[#0B3543]/90 border-2 border-[#14A2BA]/40 dark:border-[#14A2BA]/35 rounded-3xl p-4 sm:p-6 backdrop-blur-md sm:backdrop-blur-xl shadow-xl shadow-[#125D72]/10 dark:shadow-2xl">
                            <form onSubmit={handleSearch} className="space-y-3">
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#125D72] dark:text-[#14A2BA]">
                                    Kode Tiket / ID Kunjungan:
                                </label>
                                <div className="flex items-center gap-2 min-w-0">
                                    <div className="relative flex-1 min-w-0">
                                        <input
                                            type="text"
                                            value={inputTicket}
                                            onChange={(e) => setInputTicket(e.target.value.toUpperCase())}
                                            placeholder="Contoh: VST-849201"
                                            className="w-full pl-10 pr-3 sm:pr-4 py-3 rounded-2xl bg-[#E7F6F9]/55 dark:bg-[#061E27]/85 border border-[#D9D9D9] dark:border-[#125D72] text-zinc-900 dark:text-white font-mono font-bold text-sm tracking-wider placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/25"
                                        />
                                        <Search className="w-5 h-5 text-[#14A2BA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    </div>
                                    <button
                                        type="submit"
                                        className="px-4 sm:px-5 py-3 rounded-2xl bg-gradient-to-r from-[#125D72] to-[#14A2BA] hover:from-[#14A2BA] hover:to-[#125D72] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#14A2BA]/25 transition-all hover:scale-[1.02] active:scale-95 shrink-0"
                                    >
                                        Cari Tiket
                                    </button>
                                </div>
                                <p className="text-[11px] text-zinc-500 dark:text-[#E7F6F9]/60">
                                    *Kode 6 karakter terdapat pada E-Badge yang Anda dapatkan saat registrasi masuk.
                                </p>
                            </form>
                        </PageReveal>

                        {/* Search Error Alert */}
                        {searchError && (
                            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm flex items-start gap-3 shadow-lg animate-shake">
                                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-bold text-rose-900 dark:text-rose-100">ID Tiket Tidak Ditemukan</p>
                                    <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">{searchError}</p>
                                </div>
                            </div>
                        )}

                        {/* Visit Found Card */}
                        {visit && (
                            <div className="animate-pln-scale-in bg-white dark:bg-[#0B3543]/90 border-2 border-[#14A2BA]/45 dark:border-[#14A2BA]/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-xl shadow-[#125D72]/10 dark:shadow-2xl space-y-6" style={{ animationDelay: '220ms' }}>
                                
                                {/* Status Banner */}
                                <div className="flex items-center justify-between pb-4 border-b border-[#D9D9D9] dark:border-[#125D72]">
                                    <div>
                                        <span className="text-[10px] font-bold text-[#14A2BA] uppercase tracking-wider block">
                                            Tiket Kunjungan Terdaftar
                                        </span>
                                        <p className="text-xl font-mono font-black text-[#125D72] dark:text-white">
                                            #{visit.ticket_code}
                                        </p>
                                    </div>

                                    {visit.status === 'checked_out' ? (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-[#D9D9D9] dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-300">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                                            Sudah Check-Out
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-400/30 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                            Sedang di Lokasi
                                        </span>
                                    )}
                                </div>

                                {/* Details Grid */}
                                <div className="space-y-3">
                                    {(() => {
                                        const zoneTheme = getVisitZone(visit.visit_zone);
                                        return (
                                            <div className={`p-3 rounded-2xl border ${zoneTheme.accentBorderClass} flex items-center justify-between gap-2`}>
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${zoneTheme.dotClass}`} />
                                                    <span className={`text-xs font-bold ${zoneTheme.accentTextClass}`}>
                                                        {zoneTheme.label}
                                                    </span>
                                                </div>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${zoneTheme.pillClass}`}>
                                                    {zoneTheme.vitalStatus}
                                                </span>
                                            </div>
                                        );
                                    })()}
                                    <div className="p-3.5 rounded-2xl bg-[#E7F6F9]/60 dark:bg-[#072530]/80 border border-[#D9D9D9] dark:border-[#125D72]">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block mb-0.5">
                                            Nama Tamu / Penanggung Jawab
                                        </span>
                                        <p className="text-base font-extrabold text-[#125D72] dark:text-white">
                                            {visit.visitor_name}
                                        </p>
                                        <p className="text-xs text-zinc-600 dark:text-[#E7F6F9]/80 font-medium mt-0.5">
                                            {visit.institution}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3 rounded-xl bg-[#E7F6F9]/55 dark:bg-[#072530]/70 border border-[#D9D9D9] dark:border-[#125D72]">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block mb-0.5">
                                                {visit.destination_person
                                                    ? (isSubstation ? 'Menemui / TL GI' : 'Menemui / Divisi')
                                                    : (isSubstation ? 'TL Gardu Induk' : 'Divisi Dituju')}
                                            </span>
                                            <p className="text-xs font-bold text-[#125D72] dark:text-white truncate" title={visit.destination_person ? `Menemui: ${visit.destination_person}` : (visit.division?.division_name || '-')}>
                                                {visit.destination_person ? `Menemui: ${visit.destination_person}` : (visit.division?.division_name || '-')}
                                            </p>
                                        </div>

                                        <div className="p-3 rounded-xl bg-[#E7F6F9]/55 dark:bg-[#072530]/70 border border-[#D9D9D9] dark:border-[#125D72]">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block mb-0.5">
                                                Jumlah Orang
                                            </span>
                                            <p className="text-xs font-bold text-[#125D72] dark:text-white">
                                                {visit.visitor_count} Tamu
                                            </p>
                                        </div>

                                        <div className="p-3 rounded-xl bg-[#E7F6F9]/55 dark:bg-[#072530]/70 border border-[#D9D9D9] dark:border-[#125D72]">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block mb-0.5">
                                                Waktu Masuk
                                            </span>
                                            <p className="text-xs font-bold text-[#125D72] dark:text-white">
                                                {new Date(visit.check_in_time).toLocaleTimeString('id-ID', {
                                                    timeZone: 'Asia/Makassar',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })} WITA
                                            </p>
                                        </div>

                                        <div className="p-3 rounded-xl bg-[#E7F6F9]/55 dark:bg-[#072530]/70 border border-[#D9D9D9] dark:border-[#125D72]">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block mb-0.5">
                                                Durasi Kunjungan
                                            </span>
                                            <p className="text-xs font-bold text-[#125D72] dark:text-[#EFE62F]">
                                                {calculateDuration(visit.check_in_time)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* If already checked out */}
                                {visit.status === 'checked_out' ? (
                                    <div className="pt-2 space-y-4">
                                        <div className="p-4 rounded-2xl bg-[#E7F6F9] dark:bg-[#072530]/80 border border-[#14A2BA]/35 text-center space-y-1">
                                            <CheckCircle2 className="w-8 h-8 text-emerald-500 dark:text-emerald-400 mx-auto mb-1" />
                                            <h4 className="font-bold text-[#125D72] dark:text-white text-sm">
                                                Kunjungan Ini Telah Selesai
                                            </h4>
                                            <p className="text-xs text-zinc-600 dark:text-[#E7F6F9]/75">
                                                E-Badge Anda telah terverifikasi check-out. Silakan perlihatkan layar E-Badge ke petugas security.
                                            </p>
                                        </div>

                                        <Link
                                            href={route('guest.ticket', visit.ticket_code)}
                                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#125D72] to-[#14A2BA] hover:from-[#14A2BA] hover:to-[#125D72] text-white font-bold text-sm shadow-md transition-all"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                            <span>Buka E-Badge Kunjungan</span>
                                        </Link>
                                    </div>
                                ) : (
                                    /* If still checked in -> Form to confirm check out */
                                    <div className="pt-2 space-y-5">
                                        {/* Optional Satisfaction Rating */}
                                        <div className="p-4 rounded-2xl bg-[#E7F6F9]/60 dark:bg-[#072530]/80 border border-[#D9D9D9] dark:border-[#125D72] text-center space-y-2">
                                            <span className="text-xs font-bold text-[#125D72] dark:text-[#E7F6F9] block">
                                                Bagaimana pengalaman pelayanan di {isSubstation && location ? location.name : 'UPT Manado'} hari ini?
                                            </span>
                                            <div className="flex items-center justify-center gap-2">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setRating(star)}
                                                        className="p-1 text-amber-400 hover:scale-125 transition-transform"
                                                    >
                                                        <Star 
                                                            className={`w-6 h-6 ${star <= rating ? 'fill-[#EFE62F] text-amber-500 dark:text-[#EFE62F]' : 'text-zinc-300 dark:text-zinc-600'}`} 
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                            <p className="text-[10px] text-[#125D72]/75 dark:text-[#E7F6F9]/70 font-medium">
                                                {rating === 5 ? 'Sangat Memuaskan ⭐⭐⭐⭐⭐' : `${rating} dari 5 Bintang`}
                                            </p>
                                        </div>

                                        {/* Check-Out Action Button */}
                                        <button
                                            type="button"
                                            onClick={handleConfirmCheckOut}
                                            disabled={processing}
                                            className="w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-[#EFE62F] hover:bg-[#e5dc1f] text-[#125D72] font-black text-base shadow-xl shadow-[#EFE62F]/25 ring-2 ring-[#125D72]/20 dark:ring-[#EFE62F]/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                                        >
                                            <LogOut className="w-5 h-5 text-[#125D72]" />
                                            <span>
                                                {processing 
                                                    ? 'Memproses Check-Out...' 
                                                    : 'Konfirmasi Check-Out & Selesaikan Kunjungan'}
                                            </span>
                                        </button>

                                        {/* Security Notice */}
                                        <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#E7F6F9] dark:bg-[#072530]/80 border border-[#14A2BA]/35 text-xs text-zinc-700 dark:text-[#E7F6F9]/80">
                                            <ShieldCheck className="w-4 h-4 text-[#14A2BA] dark:text-emerald-400 shrink-0 mt-0.5" />
                                            <p>
                                                Setelah check-out, E-Badge Anda akan otomatis terstempel <strong className="text-[#125D72] dark:text-white">"Checked Out"</strong>. Harap perlihatkan layar tersebut kepada petugas security sebelum meninggalkan gerbang kantor.
                                            </p>
                                        </div>
                                    </div>
                                )}

                            </div>
                        )}

                    </div>
                </main>

                {/* Footer */}
                <footer className="relative z-10 border-t border-[#D9D9D9] dark:border-[#125D72]/60 bg-white/95 dark:bg-[#072530]/90 px-6 py-4 text-center text-xs text-[#125D72]/80 dark:text-[#E7F6F9]/70">
                    <p>
                        © {new Date().getFullYear()} SINTESA — PT PLN (Persero) UPT Manado • Sistem Informasi Tamu Elektronik &amp; Security Access
                    </p>
                </footer>
            </div>
        </>
    );
}
