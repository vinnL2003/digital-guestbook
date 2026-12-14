import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    AlertTriangle,
    Lock,
    CheckCircle2,
    X,
    ChevronRight,
    ChevronLeft,
    AlertOctagon,
    Zap,
    Layers,
    Tag,
    KeyRound
} from 'lucide-react';

export type InductionZoneKey = 'merah' | 'kuning' | 'biru' | 'hijau';

interface SecurityInductionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAgree?: () => void;
    initialZone?: InductionZoneKey;
    settingTitle?: string | null;
    rawContent?: string | null;
}

interface ZoneInfo {
    key: InductionZoneKey;
    number: string;
    title: string;
    name: string;
    colorName: string;
    riskBadge: string;
    vitalStatus: string;
    definition: string;
    textColor: string;
    borderColor: string;
    bgAccent: string;
    dotGlow: string;
    icon: React.ComponentType<{ className?: string }>;
    markings: string[];
    pemberlakuan: string;
}

export const PLN_ZONES: Record<InductionZoneKey, ZoneInfo> = {
    merah: {
        key: 'merah',
        number: '1',
        title: 'Zona Tertutup (Merah)',
        name: 'Zona Tertutup',
        colorName: 'Merah',
        riskBadge: 'Risiko Sangat Tinggi dan Ekstrem',
        vitalStatus: 'Sangat Vital',
        definition: 'Daerah/lokasi tertentu yang dinilai sangat vital berdasarkan penilaian risiko sangat tinggi dan ekstrem, apabila terjadi gangguan akan/dapat mengakibatkan terhentinya aktifitas perusahaan kecuali mereka yang karena tugas dan jabatannya harus berada didalam dan orang-orang tertentu yang telah mendapatkan ijin kerja berdasarkan lokasi dan jenis pekerjaan melalui surat ijin kerja (Working Permit) dari pimpinan atau pejabat berwenang.',
        textColor: 'text-rose-600 dark:text-rose-400',
        borderColor: 'border-rose-300 dark:border-rose-500/50',
        bgAccent: 'bg-rose-50/90 dark:bg-rose-950/40',
        dotGlow: 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.9)]',
        icon: AlertOctagon,
        markings: [
            'Zona ditandai dengan warna merah',
            'Diberikan rambu zona tertutup',
            'Kartu visitor/pengunjung berwarna merah',
            'Area dilengkapi dengan akses kontrol'
        ],
        pemberlakuan: 'Masuk zona wajib memperoleh akses khusus atau izin dari pejabat terkait dan/atau penanggung jawab area.'
    },
    kuning: {
        key: 'kuning',
        number: '2',
        title: 'Zona Terlarang (Kuning)',
        name: 'Zona Terlarang',
        colorName: 'Kuning',
        riskBadge: 'Risiko Tinggi',
        vitalStatus: 'Lebih Vital',
        definition: 'Daerah/lokasi tertentu yang dinilai lebih vital berdasarkan penilaian risiko tinggi dengan ketentuan bahwa apabila terjadi gangguan akan/dapat mengakibatkan timbulnya gangguan terhadap aktivitas instalasi serta mempengaruhi aktivitas organisasi kecuali mereka yang telah mendapatkan ijin kerja berdasarkan lokasi dan jenis pekerjaan melalui surat ijin kerja (Working Permit) dari pimpinan atau pejabat berwenang.',
        textColor: 'text-amber-700 dark:text-amber-400',
        borderColor: 'border-amber-300 dark:border-amber-500/50',
        bgAccent: 'bg-amber-50/90 dark:bg-amber-950/40',
        dotGlow: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)]',
        icon: AlertTriangle,
        markings: [
            'Zona ditandai dengan warna kuning',
            'Diberikan rambu zona terlarang',
            'Kartu visitor/pengunjung berwarna kuning'
        ],
        pemberlakuan: 'Masuk zona wajib memperoleh izin dari penanggung jawab area.'
    },
    biru: {
        key: 'biru',
        number: '3',
        title: 'Zona Terbatas (Biru)',
        name: 'Zona Terbatas',
        colorName: 'Biru',
        riskBadge: 'Risiko Moderat',
        vitalStatus: 'Tidak Terlalu Vital',
        definition: 'Daerah/lokasi tertentu yang dinilai tidak terlalu vital berdasarkan penilaian risiko moderat dengan ketentuan bahwa apabila terjadi suatu gangguan tidak mengakibatkan hambatan atau terhentinya aktivitas instalasi tersebut.',
        textColor: 'text-[#125D72] dark:text-sky-400',
        borderColor: 'border-[#14A2BA]/45 dark:border-sky-500/50',
        bgAccent: 'bg-[#E7F6F9] dark:bg-sky-950/40',
        dotGlow: 'bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.9)]',
        icon: Lock,
        markings: [
            'Zona ditandai dengan warna biru',
            'Diberikan rambu zona terbatas',
            'Kartu visitor/pengunjung berwarna biru'
        ],
        pemberlakuan: 'Masuk zona wajib memperoleh akses khusus atau izin dari Satuan Pengamanan.'
    },
    hijau: {
        key: 'hijau',
        number: '4',
        title: 'Zona Bebas Terbatas (Hijau)',
        name: 'Zona Bebas Terbatas',
        colorName: 'Hijau',
        riskBadge: 'Risiko Rendah',
        vitalStatus: 'Tidak Vital',
        definition: 'Merupakan daerah/lokasi tertentu yang dinilai tidak vital berdasarkan penilaian risiko rendah.',
        textColor: 'text-emerald-700 dark:text-emerald-400',
        borderColor: 'border-emerald-300 dark:border-emerald-500/50',
        bgAccent: 'bg-emerald-50/90 dark:bg-emerald-950/40',
        dotGlow: 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]',
        icon: CheckCircle2,
        markings: [
            'Zona ditandai dengan warna hijau',
            'Diberikan rambu zona bebas terbatas',
            'Kartu visitor/pengunjung berwarna hijau'
        ],
        pemberlakuan: 'Masuk zona wajib memperoleh akses khusus atau izin dari Satuan Pengamanan.'
    }
};

const ZONE_KEYS: InductionZoneKey[] = ['merah', 'kuning', 'biru', 'hijau'];

export default function SecurityInductionModal({
    isOpen,
    onClose,
    onAgree,
    initialZone = 'merah',
    settingTitle,
    rawContent
}: SecurityInductionModalProps) {
    const [activeZone, setActiveZone] = useState<InductionZoneKey>(initialZone);

    useEffect(() => {
        if (!isOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const currentZone = PLN_ZONES[activeZone];
    const CurrentIcon = currentZone.icon;

    const currentIndex = ZONE_KEYS.indexOf(activeZone);
    const prevZone = currentIndex > 0 ? ZONE_KEYS[currentIndex - 1] : null;
    const nextZone = currentIndex < ZONE_KEYS.length - 1 ? ZONE_KEYS[currentIndex + 1] : null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#125D72]/50 dark:bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-white dark:bg-[#0B3543] border-2 border-[#14A2BA]/45 dark:border-[#14A2BA]/40 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="h-1.5 w-full pln-ribbon-flow shrink-0" />

                {/* ======================================================== */}
                {/* MODAL HEADER: BRAND IDENTITY & MODE SWITCHER             */}
                {/* ======================================================== */}
                <div className="p-4 sm:p-5 border-b-2 border-[#14A2BA]/25 dark:border-[#125D72] bg-[#E7F6F9] dark:bg-[#072530] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#EFE62F] dark:bg-[#EFE62F]/15 border border-[#125D72]/15 dark:border-[#EFE62F]/40 flex items-center justify-center text-[#125D72] dark:text-[#EFE62F] flex-shrink-0 shadow-sm dark:shadow-lg dark:shadow-[#EFE62F]/10">
                            <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#125D72] dark:text-[#EFE62F] uppercase tracking-wider bg-[#EFE62F] dark:bg-[#EFE62F]/10 px-2.5 py-0.5 rounded-full border border-[#125D72]/15 dark:border-[#EFE62F]/30">
                                    <Zap className="w-3 h-3" />
                                    <span>Sistem Manajemen Pengamanan (SMP)</span>
                                </span>
                            </div>
                            <h3 className="text-sm sm:text-base font-extrabold text-[#125D72] dark:text-white leading-tight mt-1">
                                {settingTitle || 'Security Induction PT PLN (Persero) UPT Manado'}
                            </h3>
                            <p className="text-[11px] text-zinc-600 dark:text-[#E7F6F9]/75 font-medium">
                                Wilayah Kerja PT PLN (Persero) Unit Pelaksana Transmisi Manado
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 rounded-xl bg-white hover:bg-rose-50 text-[#125D72] hover:text-rose-600 border border-[#14A2BA]/35 dark:bg-transparent dark:text-sky-400 dark:hover:text-white dark:hover:bg-sky-900/60 dark:border-sky-800/50 transition-colors cursor-pointer"
                            title="Tutup"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* ======================================================== */}
                {/* MODAL BODY                                               */}
                {/* ======================================================== */}
                <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5 bg-[#F6FBFD] dark:bg-transparent">
                    {/* OFFICIAL PREAMBLE BANNER */}
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-[#E7F6F9] dark:bg-sky-950/40 border-[1.5px] border-[#14A2BA]/35 dark:border-sky-800/50 flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#14A2BA]/15 dark:bg-sky-500/20 text-[#125D72] dark:text-sky-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div className="text-xs text-zinc-700 dark:text-sky-200/90 leading-relaxed font-sans">
                            <span className="font-bold text-[#125D72] dark:text-white">Ketentuan Umum: </span>
                            Sesuai dengan penerapan Sistem Manajemen Pengamanan (SMP) di wilayah kerja PT PLN (Persero) Unit Pelaksana Transmisi Manado, maka setiap tamu dipersyaratkan memahami dan melaksanakan peraturan keamanan yang dibuat sebagai berikut:
                        </div>
                    </div>

                    {/* INTERACTIVE 4 ZONE TABS */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-bold text-[#125D72] dark:text-sky-300 uppercase tracking-wider flex items-center gap-1.5">
                                <Layers className="w-3.5 h-3.5 text-[#14A2BA] dark:text-sky-400" />
                                <span>Pilih Zonasi Pengamanan:</span>
                            </span>
                            <span className="text-[11px] text-zinc-500 dark:text-sky-400/80 hidden sm:inline">
                                Klik untuk melihat ketentuan masing-masing zona
                            </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {ZONE_KEYS.map((key) => {
                                const z = PLN_ZONES[key];
                                const isActive = activeZone === key;

                                let activeCardStyle = '';
                                if (key === 'merah') {
                                    activeCardStyle = isActive
                                        ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-500/25 shadow-md dark:bg-gradient-to-br dark:from-red-950/90 dark:via-red-900/60 dark:to-slate-950 dark:border-red-500 dark:ring-red-500/50 dark:shadow-lg dark:shadow-red-950/80'
                                        : 'bg-white border-rose-200 hover:bg-rose-50/70 hover:border-rose-300 dark:bg-red-950/20 dark:border-red-900/40 dark:hover:bg-red-950/40 dark:hover:border-red-700/60';
                                } else if (key === 'kuning') {
                                    activeCardStyle = isActive
                                        ? 'bg-amber-50 border-amber-500 ring-2 ring-[#EFE62F]/60 shadow-md dark:bg-gradient-to-br dark:from-amber-950/90 dark:via-amber-900/60 dark:to-slate-950 dark:border-amber-400 dark:ring-amber-400/50 dark:shadow-lg dark:shadow-amber-950/80'
                                        : 'bg-white border-amber-200 hover:bg-amber-50/70 hover:border-amber-300 dark:bg-amber-950/20 dark:border-amber-900/40 dark:hover:bg-amber-950/40 dark:hover:border-amber-700/60';
                                } else if (key === 'biru') {
                                    activeCardStyle = isActive
                                        ? 'bg-[#E7F6F9] border-[#14A2BA] ring-2 ring-[#14A2BA]/30 shadow-md dark:bg-gradient-to-br dark:from-sky-950/90 dark:via-sky-900/60 dark:to-slate-950 dark:border-sky-400 dark:ring-sky-400/50 dark:shadow-lg dark:shadow-sky-950/80'
                                        : 'bg-white border-[#14A2BA]/30 hover:bg-[#E7F6F9]/60 hover:border-[#14A2BA]/60 dark:bg-sky-950/20 dark:border-sky-900/40 dark:hover:bg-sky-950/40 dark:hover:border-sky-700/60';
                                } else {
                                    activeCardStyle = isActive
                                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/25 shadow-md dark:bg-gradient-to-br dark:from-emerald-950/90 dark:via-emerald-900/60 dark:to-slate-950 dark:border-emerald-400 dark:ring-emerald-400/50 dark:shadow-lg dark:shadow-emerald-950/80'
                                        : 'bg-white border-emerald-200 hover:bg-emerald-50/70 hover:border-emerald-300 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:hover:bg-emerald-950/40 dark:hover:border-emerald-700/60';
                                }

                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setActiveZone(key)}
                                        className={`p-3 rounded-2xl border-2 text-left transition-all relative overflow-hidden group cursor-pointer ${activeCardStyle}`}
                                    >
                                        <div className="flex items-center justify-between gap-1 mb-1">
                                            <div className="flex items-center gap-1.5">
                                                <span className={`w-2.5 h-2.5 rounded-full ${z.dotGlow}`} />
                                                <span className="font-extrabold text-xs text-zinc-900 dark:text-white">
                                                    {z.colorName}
                                                </span>
                                            </div>
                                            <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 opacity-75">
                                                #{z.number}
                                            </span>
                                        </div>

                                        <div className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 truncate">
                                            {z.name}
                                        </div>

                                        <div className="mt-1 flex items-center justify-between">
                                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${key === 'merah' ? 'bg-rose-100 text-rose-700 dark:bg-red-500/20 dark:text-red-300' :
                                                key === 'kuning' ? 'bg-[#EFE62F]/50 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300' :
                                                    key === 'biru' ? 'bg-[#E7F6F9] text-[#125D72] dark:bg-sky-500/20 dark:text-sky-300' :
                                                        'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                                }`}>
                                                {z.riskBadge}
                                            </span>
                                            {isActive && (
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#125D72] dark:bg-white animate-ping" />
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* ACTIVE ZONE SHOWCASE CARD */}
                    <div className={`rounded-3xl border-2 ${currentZone.borderColor} ${currentZone.bgAccent} p-5 sm:p-6 backdrop-blur-xl relative overflow-hidden shadow-lg dark:shadow-2xl transition-all`}>

                        {/* Ambient Glow */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/40 dark:bg-white/5 rounded-full blur-3xl pointer-events-none" />

                        {/* Zone Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-4">
                            <div className="flex items-start gap-3.5">
                                <div className={`w-12 h-12 rounded-2xl bg-white dark:bg-black/30 border-2 ${currentZone.borderColor} flex items-center justify-center flex-shrink-0 shadow-sm dark:shadow-lg`}>
                                    <CurrentIcon className={`w-6 h-6 ${currentZone.textColor}`} />
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="text-base sm:text-lg font-black text-zinc-900 dark:text-white tracking-tight">
                                            {currentZone.number}. {currentZone.title}
                                        </h4>
                                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${currentZone.borderColor} ${currentZone.textColor} bg-white dark:bg-black/40`}>
                                            {currentZone.riskBadge}
                                        </span>
                                    </div>
                                    <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-0.5">
                                        Klasifikasi Keamanan: <span className="font-bold text-zinc-900 dark:text-white">{currentZone.vitalStatus}</span>
                                    </p>
                                </div>
                            </div>

                            {/* Prev / Next controls */}
                            <div className="flex items-center gap-1.5 self-end sm:self-auto">
                                <button
                                    type="button"
                                    disabled={!prevZone}
                                    onClick={() => prevZone && setActiveZone(prevZone)}
                                    className="px-2.5 py-1 rounded-xl bg-white hover:bg-zinc-50 border border-black/15 text-xs font-semibold text-zinc-700 hover:text-zinc-950 dark:bg-black/40 dark:border-white/10 dark:text-zinc-300 dark:hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1 cursor-pointer"
                                >
                                    <ChevronLeft className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Sebelumnya</span>
                                </button>
                                <button
                                    type="button"
                                    disabled={!nextZone}
                                    onClick={() => nextZone && setActiveZone(nextZone)}
                                    className="px-2.5 py-1 rounded-xl bg-white hover:bg-zinc-50 border border-black/15 text-xs font-semibold text-zinc-700 hover:text-zinc-950 dark:bg-black/40 dark:border-white/10 dark:text-zinc-300 dark:hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1 cursor-pointer"
                                >
                                    <span className="hidden sm:inline">Selanjutnya</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Section 1: Definisi Daerah/Lokasi (Exact Text from Document) */}
                        <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 space-y-1.5 shadow-sm">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#125D72] dark:text-white">
                                <span className={`w-2 h-2 rounded-full ${currentZone.dotGlow}`} />
                                <span>Karakteristik & Definisi Daerah/Lokasi:</span>
                            </div>
                            <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed font-sans">
                                {currentZone.definition}
                            </p>
                        </div>

                        {/* Section 2: Two Pillars from Document (Penandaan/Pembatasan & Pemberlakuan) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            {/* Pillar 1: Penandaan / Pembatasan */}
                            <div className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 space-y-2.5 shadow-sm">
                                <div className="flex items-center gap-2 text-xs font-bold text-[#125D72] dark:text-white">
                                    <Tag className={`w-4 h-4 ${currentZone.textColor}`} />
                                    <span>Penandaan / Pembatasan:</span>
                                </div>
                                <ul className="text-xs text-zinc-700 dark:text-zinc-200 space-y-2">
                                    {currentZone.markings.map((item, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className={`mt-0.5 font-bold ${currentZone.textColor}`}>•</span>
                                            <span className="leading-snug">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Pillar 2: Pemberlakuan */}
                            <div className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-black/10 dark:border-white/10 space-y-2.5 shadow-sm">
                                <div className="flex items-center gap-2 text-xs font-bold text-[#125D72] dark:text-white">
                                    <KeyRound className={`w-4 h-4 ${currentZone.textColor}`} />
                                    <span>Pemberlakuan:</span>
                                </div>
                                <div className="p-3 rounded-xl bg-[#E7F6F9]/60 dark:bg-black/30 border border-[#14A2BA]/25 dark:border-white/10 text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed">
                                    {currentZone.pemberlakuan}
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* OFFICIAL FOOTER NOTICE */}
                    <div className="p-3 rounded-xl bg-[#E7F6F9] dark:bg-black/30 border border-[#14A2BA]/35 dark:border-sky-900/50 text-[11px] text-[#125D72] dark:text-sky-300/80 text-center font-sans">
                        <em>"Peraturan ini akan selalu ditinjau dan diubah sewaktu-waktu sesuai perkembangan yang ada."</em>
                    </div>
                </div>

                {/* ======================================================== */}
                {/* MODAL FOOTER                                             */}
                {/* ======================================================== */}
                <div className="p-4 sm:p-5 border-t-2 border-[#14A2BA]/25 dark:border-sky-900/80 bg-[#E7F6F9] dark:bg-[#06111f] flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-[#125D72]/85 dark:text-sky-300/70 text-center sm:text-left font-medium">
                        *Dengan mengklik setuju, Anda menyatakan memahami dan bersedia mematuhi peraturan keamanan di atas.
                    </p>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border-[1.5px] border-[#14A2BA]/45 text-xs font-semibold text-[#125D72] dark:bg-transparent dark:border-[#125D72] dark:text-[#E7F6F9] dark:hover:text-white dark:hover:bg-[#125D72]/50 transition-colors cursor-pointer"
                        >
                            Tutup
                        </button>

                        {onAgree && (
                            <button
                                type="button"
                                onClick={() => {
                                    onAgree();
                                    onClose();
                                }}
                                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#125D72] via-[#14A2BA] to-[#125D72] hover:from-[#14A2BA] hover:to-[#13889E] text-white text-xs font-bold transition-all shadow-lg shadow-[#14A2BA]/25 ring-1 ring-[#14A2BA]/40 cursor-pointer"
                            >
                                <CheckCircle2 className="w-4 h-4 text-[#EFE62F]" />
                                <span>Saya Paham & Setuju</span>
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
