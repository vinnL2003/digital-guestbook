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
            'bg-gradient-to-br from-red-950/90 via-red-900/60 to-slate-950 border-red-500 ring-2 ring-red-500/50 shadow-lg shadow-red-950/70',
        selectorInactiveClass:
            'bg-red-950/20 border-red-900/50 hover:bg-red-950/40 hover:border-red-600/70',
        shineGradient: 'from-red-500 via-rose-400 to-red-600',
        badgeWrapperClass: 'bg-red-950/35 border-red-700/60 shadow-2xl shadow-red-950/40',
        bannerStripClass: 'bg-gradient-to-r from-red-600 via-rose-600 to-red-600 text-white',
        headerBgClass: 'border-b border-red-800/60 bg-red-950/40',
        pillClass: 'bg-red-500/15 text-red-300 border-red-500/40',
        dashboardPillClass: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
        ambientOrbClass: 'bg-red-500/15',
        accentTextClass: 'text-red-300',
        accentBorderClass: 'border-red-500/40 bg-red-950/40',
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
            'bg-gradient-to-br from-amber-950/90 via-amber-900/60 to-slate-950 border-amber-400 ring-2 ring-amber-400/50 shadow-lg shadow-amber-950/70',
        selectorInactiveClass:
            'bg-amber-950/20 border-amber-900/50 hover:bg-amber-950/40 hover:border-amber-600/70',
        shineGradient: 'from-amber-400 via-yellow-300 to-amber-500',
        badgeWrapperClass: 'bg-amber-950/30 border-amber-600/60 shadow-2xl shadow-amber-950/40',
        bannerStripClass: 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400 text-zinc-950',
        headerBgClass: 'border-b border-amber-800/60 bg-amber-950/35',
        pillClass: 'bg-amber-400/15 text-amber-300 border-amber-400/40',
        dashboardPillClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
        ambientOrbClass: 'bg-amber-500/15',
        accentTextClass: 'text-amber-300',
        accentBorderClass: 'border-amber-500/40 bg-amber-950/40',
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
            'bg-gradient-to-br from-sky-950/90 via-sky-900/60 to-slate-950 border-sky-400 ring-2 ring-sky-400/50 shadow-lg shadow-sky-950/70',
        selectorInactiveClass:
            'bg-sky-950/20 border-sky-900/50 hover:bg-sky-950/40 hover:border-sky-600/70',
        shineGradient: 'from-sky-400 via-blue-500 to-cyan-400',
        badgeWrapperClass: 'bg-sky-950/40 border-sky-700/60 shadow-2xl shadow-sky-950/40',
        bannerStripClass: 'bg-gradient-to-r from-sky-600 via-blue-600 to-sky-600 text-white',
        headerBgClass: 'border-b border-sky-800/60 bg-sky-950/40',
        pillClass: 'bg-sky-500/15 text-sky-300 border-sky-400/40',
        dashboardPillClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
        ambientOrbClass: 'bg-sky-500/15',
        accentTextClass: 'text-sky-300',
        accentBorderClass: 'border-sky-500/40 bg-sky-950/40',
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
            'bg-gradient-to-br from-emerald-950/90 via-emerald-900/60 to-slate-950 border-emerald-400 ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-950/70',
        selectorInactiveClass:
            'bg-emerald-950/20 border-emerald-900/50 hover:bg-emerald-950/40 hover:border-emerald-600/70',
        shineGradient: 'from-emerald-400 via-green-500 to-teal-400',
        badgeWrapperClass: 'bg-emerald-950/35 border-emerald-700/60 shadow-2xl shadow-emerald-950/40',
        bannerStripClass: 'bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-600 text-white',
        headerBgClass: 'border-b border-emerald-800/60 bg-emerald-950/40',
        pillClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
        dashboardPillClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
        ambientOrbClass: 'bg-emerald-500/15',
        accentTextClass: 'text-emerald-300',
        accentBorderClass: 'border-emerald-500/40 bg-emerald-950/40',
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
