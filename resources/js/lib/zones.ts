import { VisitZone } from '@/types';

export interface ZoneTheme {
    key: VisitZone;
    label: string;
    shortLabel: string;
    cardTitle: string;
    riskLabel: string;
    vitalStatus: string;
    accessNote: string;
    dotClass: string;
    selectorActiveClass: string;
    selectorInactiveClass: string;
    shineGradient: string;
    badgeWrapperClass: string;
    bannerStripClass: string;
    headerBgClass: string;
    pillClass: string;
    dashboardPillClass: string;
    ambientOrbClass: string;
    accentTextClass: string;
    accentBorderClass: string;
    confettiColors: string[];
    spotlightRgba: string;
    pdfRgb: [number, number, number];
    pdfAccentRgb: [number, number, number];
}

export const VISIT_ZONES: Record<VisitZone, ZoneTheme> = {
    merah: {
        key: 'merah',
        label: 'Zona Tertutup (Merah)',
        shortLabel: 'Zona Merah',
        cardTitle: 'KARTU VISITOR • ZONA TERTUTUP (MERAH)',
        riskLabel: 'Risiko Sangat Tinggi',
        vitalStatus: 'Sangat Vital',
        accessNote: 'Wajib memperoleh akses khusus / izin pejabat terkait & penanggung jawab area (Working Permit).',
        dotClass: 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.9)]',
        selectorActiveClass:
            'bg-red-50 border-red-500 ring-2 ring-red-400/50 shadow-md dark:bg-gradient-to-br dark:from-red-950/90 dark:via-red-900/60 dark:to-slate-950 dark:border-red-500 dark:shadow-lg dark:shadow-red-950/70',
        selectorInactiveClass:
            'bg-red-50/45 border-red-200 hover:bg-red-50 hover:border-red-400 dark:bg-red-950/20 dark:border-red-900/50 dark:hover:bg-red-950/40 dark:hover:border-red-600/70',
        shineGradient: 'from-red-500 via-rose-400 to-red-600',
        badgeWrapperClass: 'bg-white border-red-300 shadow-2xl shadow-red-500/15 dark:bg-red-950/35 dark:border-red-700/60 dark:shadow-red-950/40',
        bannerStripClass: 'bg-gradient-to-r from-red-600 via-rose-600 to-red-600 text-white',
        headerBgClass: 'border-b border-red-200 bg-red-50/80 dark:border-red-800/60 dark:bg-red-950/40',
        pillClass: 'bg-red-100 text-red-700 border-red-300 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/40',
        dashboardPillClass: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
        ambientOrbClass: 'bg-red-500/15',
        accentTextClass: 'text-red-700 dark:text-red-300',
        accentBorderClass: 'border-red-300 bg-red-50/85 dark:border-red-500/40 dark:bg-red-950/40',
        confettiColors: ['#ef4444', '#f43f5e', '#fca5a5', '#ffffff'],
        spotlightRgba: 'rgba(244, 63, 94, 0.20)',
        pdfRgb: [220, 38, 38],
        pdfAccentRgb: [252, 165, 165],
    },
    kuning: {
        key: 'kuning',
        label: 'Zona Terlarang (Kuning)',
        shortLabel: 'Zona Kuning',
        cardTitle: 'KARTU VISITOR • ZONA TERLARANG (KUNING)',
        riskLabel: 'Risiko Tinggi',
        vitalStatus: 'Lebih Vital',
        accessNote: 'Wajib memperoleh izin resmi dari penanggung jawab area sebelum memasuki instalasi.',
        dotClass: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]',
        selectorActiveClass:
            'bg-amber-50 border-amber-500 ring-2 ring-amber-400/50 shadow-md dark:bg-gradient-to-br dark:from-amber-950/90 dark:via-amber-900/60 dark:to-slate-950 dark:border-amber-400 dark:shadow-lg dark:shadow-amber-950/70',
        selectorInactiveClass:
            'bg-amber-50/45 border-amber-200 hover:bg-amber-50 hover:border-amber-400 dark:bg-amber-950/20 dark:border-amber-900/50 dark:hover:bg-amber-950/40 dark:hover:border-amber-600/70',
        shineGradient: 'from-amber-400 via-yellow-300 to-amber-500',
        badgeWrapperClass: 'bg-white border-amber-300 shadow-2xl shadow-amber-500/15 dark:bg-amber-950/30 dark:border-amber-600/60 dark:shadow-amber-950/40',
        bannerStripClass: 'bg-gradient-to-r from-[#EFE62F] via-amber-400 to-[#EFE62F] text-zinc-950',
        headerBgClass: 'border-b border-amber-200 bg-amber-50/80 dark:border-amber-800/60 dark:bg-amber-950/35',
        pillClass: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/40',
        dashboardPillClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
        ambientOrbClass: 'bg-amber-500/15',
        accentTextClass: 'text-amber-800 dark:text-amber-300',
        accentBorderClass: 'border-amber-300 bg-amber-50/85 dark:border-amber-500/40 dark:bg-amber-950/40',
        confettiColors: ['#f59e0b', '#fbbf24', '#fde047', '#ffffff'],
        spotlightRgba: 'rgba(251, 191, 36, 0.20)',
        pdfRgb: [217, 119, 6],
        pdfAccentRgb: [253, 224, 71],
    },
    biru: {
        key: 'biru',
        label: 'Zona Terbatas (Biru)',
        shortLabel: 'Zona Biru',
        cardTitle: 'KARTU VISITOR • ZONA TERBATAS (BIRU)',
        riskLabel: 'Risiko Moderat',
        vitalStatus: 'Tidak Terlalu Vital',
        accessNote: 'Wajib memperoleh akses khusus atau izin dari Satuan Pengamanan.',
        dotClass: 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.9)]',
        selectorActiveClass:
            'bg-sky-50 border-sky-500 ring-2 ring-sky-400/50 shadow-md dark:bg-gradient-to-br dark:from-sky-950/90 dark:via-sky-900/60 dark:to-slate-950 dark:border-sky-400 dark:shadow-lg dark:shadow-sky-950/70',
        selectorInactiveClass:
            'bg-sky-50/45 border-sky-200 hover:bg-sky-50 hover:border-sky-400 dark:bg-sky-950/20 dark:border-sky-900/50 dark:hover:bg-sky-950/40 dark:hover:border-sky-600/70',
        shineGradient: 'from-sky-400 via-blue-500 to-cyan-400',
        badgeWrapperClass: 'bg-white border-sky-300 shadow-2xl shadow-sky-500/15 dark:bg-sky-950/40 dark:border-sky-700/60 dark:shadow-sky-950/40',
        bannerStripClass: 'bg-gradient-to-r from-[#125D72] via-[#14A2BA] to-[#125D72] text-white',
        headerBgClass: 'border-b border-sky-200 bg-sky-50/80 dark:border-sky-800/60 dark:bg-sky-950/40',
        pillClass: 'bg-sky-100 text-sky-700 border-sky-300 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/40',
        dashboardPillClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
        ambientOrbClass: 'bg-sky-500/15',
        accentTextClass: 'text-sky-700 dark:text-sky-300',
        accentBorderClass: 'border-sky-300 bg-sky-50/85 dark:border-sky-500/40 dark:bg-sky-950/40',
        confettiColors: ['#0ea5e9', '#38bdf8', '#2563eb', '#ffffff'],
        spotlightRgba: 'rgba(56, 189, 248, 0.20)',
        pdfRgb: [2, 132, 199],
        pdfAccentRgb: [125, 211, 252],
    },
    hijau: {
        key: 'hijau',
        label: 'Zona Bebas Terbatas (Hijau)',
        shortLabel: 'Zona Hijau',
        cardTitle: 'KARTU VISITOR • ZONA BEBAS TERBATAS (HIJAU)',
        riskLabel: 'Risiko Rendah',
        vitalStatus: 'Tidak Vital',
        accessNote: 'Wajib memperoleh akses khusus atau izin dari Satuan Pengamanan.',
        dotClass: 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]',
        selectorActiveClass:
            'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-400/50 shadow-md dark:bg-gradient-to-br dark:from-emerald-950/90 dark:via-emerald-900/60 dark:to-slate-950 dark:border-emerald-400 dark:shadow-lg dark:shadow-emerald-950/70',
        selectorInactiveClass:
            'bg-emerald-50/45 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-400 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:hover:bg-emerald-950/40 dark:hover:border-emerald-600/70',
        shineGradient: 'from-emerald-400 via-green-500 to-teal-400',
        badgeWrapperClass: 'bg-white border-emerald-300 shadow-2xl shadow-emerald-500/15 dark:bg-emerald-950/35 dark:border-emerald-700/60 dark:shadow-emerald-950/40',
        bannerStripClass: 'bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-600 text-white',
        headerBgClass: 'border-b border-emerald-200 bg-emerald-50/80 dark:border-emerald-800/60 dark:bg-emerald-950/40',
        pillClass: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/40',
        dashboardPillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
        ambientOrbClass: 'bg-emerald-500/15',
        accentTextClass: 'text-emerald-700 dark:text-emerald-300',
        accentBorderClass: 'border-emerald-300 bg-emerald-50/85 dark:border-emerald-500/40 dark:bg-emerald-950/40',
        confettiColors: ['#10b981', '#34d399', '#14b8a6', '#ffffff'],
        spotlightRgba: 'rgba(52, 211, 153, 0.20)',
        pdfRgb: [5, 150, 105],
        pdfAccentRgb: [110, 231, 183],
    },
};

export const VISIT_ZONE_LIST: ZoneTheme[] = [
    VISIT_ZONES.merah,
    VISIT_ZONES.kuning,
    VISIT_ZONES.biru,
    VISIT_ZONES.hijau,
];

export function getVisitZone(zone?: string | null): ZoneTheme {
    if (zone && zone in VISIT_ZONES) {
        return VISIT_ZONES[zone as VisitZone];
    }
    return VISIT_ZONES.hijau;
}
