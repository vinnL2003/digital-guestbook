import React, { useEffect, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { OfficeLocation, SiteSetting, Visit } from '@/types';
import { getVisitZone } from '@/lib/zones';
import { saveActiveBadge } from '@/lib/activeBadge';
import confetti from 'canvas-confetti';
import {
    CheckCircle2,
    Printer,
    ArrowLeft,
    Calendar,
    Clock,
    Building2,
    User,
    Users,
    Briefcase,
    MapPin,
    FileText,
    Download,
    Fingerprint,
    ShieldCheck,
    Lock,
    Sparkles,
    Check,
    PenTool,
    Zap,
    LogOut,
    Eye,
    X,
    Phone
} from 'lucide-react';
import PlnBrandHeader from '@/Components/PlnBrandHeader';
import PageReveal from '@/Components/PageReveal';
import { ThemeToggleButton } from '@/lib/theme';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ShineBorder } from '@/components/ui/shine-border-02';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface TicketProps {
    visit: Visit;
    setting: SiteSetting;
    location?: OfficeLocation;
}

export default function Ticket({ visit, setting, location }: TicketProps) {
    const resolvedLocation = location ?? visit.office_location;
    const isSubstation = Boolean(resolvedLocation && !resolvedLocation.is_head_office);
    const locationTitle = isSubstation && resolvedLocation ? resolvedLocation.name : 'PT PLN (Persero) UPT Manado';
    const headerSubtitle = isSubstation && resolvedLocation
        ? (resolvedLocation.ultg && resolvedLocation.ultg !== resolvedLocation.name ? `${resolvedLocation.name} • ${resolvedLocation.ultg}` : resolvedLocation.name)
        : 'Unit Pelaksana Transmisi Manado';
    const welcomeHref = isSubstation && resolvedLocation ? route('guest.gi.welcome', resolvedLocation.slug) : route('guest.welcome');
    const checkOutHref = isSubstation && resolvedLocation
        ? route('guest.gi.check-out', { slug: resolvedLocation.slug, ticket: visit.ticket_code })
        : route('guest.check-out', { ticket: visit.ticket_code });

    const ticketRef = useRef<HTMLDivElement | null>(null);
    const zoneTheme = getVisitZone(visit.visit_zone);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedMemberPreview, setSelectedMemberPreview] = useState<{
        index: number;
        name: string;
        is_leader: boolean;
        selfie_base64?: string | null;
        signature_base64?: string | null;
    } | null>(null);

    // Simpan otomatis E-Badge ke perangkat tamu agar tidak hilang saat browser tertutup
    useEffect(() => {
        saveActiveBadge(visit, resolvedLocation?.slug ?? null);
    }, [visit.ticket_code, visit.status, visit.visit_zone, resolvedLocation?.slug]);

    // Fire confetti slightly after initial paint so badge animation stays silky smooth
    useEffect(() => {
        const timer = window.setTimeout(() => {
            try {
                const isMobile = window.innerWidth < 640;
                confetti({
                    particleCount: isMobile ? 30 : 55,
                    spread: isMobile ? 55 : 70,
                    origin: { y: 0.6 },
                    colors: zoneTheme.confettiColors,
                    disableForReducedMotion: true,
                });
            } catch (e) {
                // ignore if blocked
            }
        }, 350);

        return () => window.clearTimeout(timer);
    }, [visit.visit_zone]);

    const handlePrint = () => {
        window.print();
    };

    const membersList = (visit.members && visit.members.length > 0)
        ? visit.members
        : [{ id: 1, visit_id: visit.id, name: visit.visitor_name, signature_base64: visit.signature_base64, selfie_base64: visit.selfie_base64, is_leader: true }];

    const handleDownloadPdf = () => {
        const resolveImageFormat = (dataUrl?: string | null): 'PNG' | 'JPEG' | 'WEBP' => {
            if (!dataUrl) return 'JPEG';
            if (dataUrl.startsWith('data:image/png')) return 'PNG';
            if (dataUrl.startsWith('data:image/webp')) return 'WEBP';
            return 'JPEG';
        };

        // Adjust PDF page height dynamically if group has many members
        const extraHeight = Math.max(14, (membersList.length - 1) * 18 + 14);
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: [105, 148 + extraHeight], // Dynamic A6 height
        });

        // Header (Colored by Visit Zone)
        doc.setFillColor(...zoneTheme.pdfRgb);
        doc.rect(0, 0, 105, 18, 'F');
        doc.setFillColor(...zoneTheme.pdfAccentRgb);
        doc.rect(0, 18, 105, 1.5, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10.5);
        doc.setFont('helvetica', 'bold');
        doc.text(isSubstation && resolvedLocation ? resolvedLocation.name.toUpperCase() : 'SINTESA — PT PLN (PERSERO) UPT MANADO', 52.5, 8.5, { align: 'center' });
        doc.setFontSize(7.5);
        doc.setFont('helvetica', 'normal');
        doc.text(
            isSubstation ? `SINTESA PT PLN (PERSERO) UPT MANADO • ${zoneTheme.shortLabel.toUpperCase()}` : `E-BADGE RESMI SINTESA • ${zoneTheme.shortLabel.toUpperCase()}`,
            52.5,
            13.5,
            { align: 'center' }
        );

        // Ticket Code Box
        doc.setFillColor(243, 248, 252);
        doc.roundedRect(8, 23, 89, 14, 2, 2, 'F');
        doc.setTextColor(7, 21, 38);
        doc.setFontSize(8);
        doc.text('ID BADGE / TIKET KUNJUNGAN', 52.5, 28, { align: 'center' });
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...zoneTheme.pdfRgb);
        doc.text(visit.ticket_code, 52.5, 34, { align: 'center' });

        // Visitor Details Table
        const checkInDate = new Date(visit.check_in_time).toLocaleString('id-ID', {
            timeZone: 'Asia/Makassar',
            dateStyle: 'medium',
            timeStyle: 'short',
        }) + ' WITA';

        const membersNames = membersList.map(m => m.name).join(', ');

        autoTable(doc, {
            startY: 38,
            theme: 'plain',
            styles: { fontSize: 8, cellPadding: 1.5, textColor: [30, 41, 59] },
            columnStyles: {
                0: { fontStyle: 'bold', cellWidth: 32 },
                1: { cellWidth: 55 },
            },
            body: [
                ['Nama Pengunjung', `: ${visit.visitor_name}`],
                ...(membersList.length > 1 ? [['Daftar Rombongan', `: ${membersNames}`]] : []),
                ['Instansi / Asal', `: ${visit.institution}`],
                ['Nomor Telepon', `: ${visit.phone_number}`],
                ['Tujuan Divisi', `: ${visit.division ? visit.division.division_name : '-'}`],
                ['Zona Kunjungan', `: ${zoneTheme.label}`],
                ...(visit.destination_person ? [['Menemui (Pihak)', `: ${visit.destination_person}`]] : []),
                ['Lokasi Ruangan', `: ${visit.division?.room_location || '-'}`],
                ['Jumlah Tamu', `: ${visit.visitor_count} Orang`],
                ['Waktu Masuk', `: ${checkInDate}`],
                ['Keperluan', `: ${visit.purpose}`],
            ],
        });

        // Add Individual Selfie & Signature Images for each group member
        // @ts-ignore
        let currentY = (doc.lastAutoTable?.finalY || 95) + 4;
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text(`Bukti Swafoto & Tanda Tangan (${membersList.length} Orang):`, 10, currentY);
        currentY += 5;

        const pageHeight = doc.internal.pageSize.getHeight();
        membersList.forEach((m, idx) => {
            if (currentY + 18 > pageHeight - 10) {
                doc.addPage();
                currentY = 12;
            }
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(14, 140, 228);
            doc.text(`${idx + 1}. ${m.name} (${m.is_leader ? 'Ketua' : 'Anggota'}):`, 10, currentY + 5, { maxWidth: 40 });

            const selfieSrc = m.selfie_base64 || (m.is_leader ? visit.selfie_base64 : null);
            if (selfieSrc) {
                try {
                    doc.addImage(selfieSrc, resolveImageFormat(selfieSrc), 52, currentY - 1, 12, 12);
                } catch (err) {
                    // fallback
                }
            }

            if (m.signature_base64) {
                try {
                    doc.addImage(m.signature_base64, resolveImageFormat(m.signature_base64), 67, currentY, 28, 11);
                } catch (err) {
                    // fallback
                }
            }
            currentY += 16;
        });

        // Footer note
        doc.setFontSize(6.5);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(148, 163, 184);
        doc.text('*Harap tunjukkan badge ini kepada petugas saat check-out kepulangan.', 52.5, Math.min(currentY + 4, pageHeight - 5), { align: 'center' });

        doc.save(`Badge-Tamu-${visit.ticket_code}.pdf`);
    };

    const checkInDateObj = new Date(visit.check_in_time);

    const formattedDate = checkInDateObj.toLocaleDateString('id-ID', {
        timeZone: 'Asia/Makassar',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    const formattedTime = checkInDateObj.toLocaleTimeString('id-ID', {
        timeZone: 'Asia/Makassar',
        hour: '2-digit',
        minute: '2-digit',
    });

    const checkOutDateObj = visit.check_out_time ? new Date(visit.check_out_time) : null;
    const formattedCheckOutTime = checkOutDateObj ? checkOutDateObj.toLocaleTimeString('id-ID', {
        timeZone: 'Asia/Makassar',
        hour: '2-digit',
        minute: '2-digit',
    }) : null;

    const calculateDuration = () => {
        if (!visit.check_in_time) return '-';
        const inTime = new Date(visit.check_in_time).getTime();
        const outTime = visit.check_out_time ? new Date(visit.check_out_time).getTime() : new Date().getTime();
        const diffMs = Math.max(0, outTime - inTime);
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        if (hours > 0) {
            return `${hours} Jam ${mins} Menit`;
        }
        return `${Math.max(1, mins)} Menit`;
    };

    return (
        <>
            <Head title={`E-Badge SINTESA: ${visit.ticket_code} - ${locationTitle}`} />

            <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#E7F6F9] dark:bg-[#082732] text-[#125D72] dark:text-[#E7F6F9] flex flex-col relative selection:bg-[#14A2BA] selection:text-white pb-20 transition-colors duration-300">
                {/* PLN Palette Top Gradient Ribbon */}
                <div className="print:hidden h-1.5 w-full pln-ribbon-flow relative z-20" />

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
                    <div className={`absolute top-1/4 left-1/4 w-64 h-64 sm:w-[450px] sm:h-[450px] rounded-full ${zoneTheme.ambientOrbClass} blur-[72px] sm:blur-[130px] transform-gpu`} />
                    <div className={`absolute bottom-10 right-1/4 w-64 h-64 sm:w-[450px] sm:h-[450px] rounded-full ${zoneTheme.ambientOrbClass} blur-[72px] sm:blur-[130px] transform-gpu`} />
                </div>

                {/* Header (hidden during print) */}
                <header className="print:hidden animate-pln-header-down relative z-10 border-b-2 border-[#14A2BA]/30 dark:border-[#14A2BA]/25 bg-white/95 dark:bg-[#082732]/90 backdrop-blur-md px-3.5 sm:px-6 py-3 shadow-sm">
                    <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
                        <Link
                            href={welcomeHref}
                            className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-[#125D72] dark:text-[#E7F6F9] hover:text-[#14A2BA] dark:hover:text-white transition-all active:scale-95 py-2 px-2.5 sm:px-3 rounded-xl bg-[#E7F6F9]/70 hover:bg-[#E7F6F9] dark:bg-transparent dark:hover:bg-[#125D72]/60 border border-[#D9D9D9] dark:border-[#125D72] shrink-0"
                        >
                            <ArrowLeft className="w-4 h-4 shrink-0" />
                            <span>Kembali<span className="hidden sm:inline"> ke Halaman Depan</span></span>
                        </Link>

                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <PlnBrandHeader
                                size="sm"
                                showTitle={true}
                                subtitle={headerSubtitle}
                                unitLogoUrl={resolvedLocation?.logo_url}
                                variant="auto"
                            />
                            <ThemeToggleButton compact />
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
                    <div className="max-w-md w-full space-y-6">

                        {/* Action Bar (hidden during print) */}
                        <PageReveal delay={80} className="print:hidden flex flex-wrap items-center justify-end gap-2">
                            <Button
                                variant="outline"
                                onClick={handlePrint}
                                className="gap-1.5 h-10 px-3 sm:px-3.5 text-xs sm:text-sm border-[#D9D9D9] dark:border-[#125D72] bg-white hover:bg-[#E7F6F9] dark:bg-[#0B3543] dark:hover:bg-[#125D72] text-[#125D72] dark:text-[#E7F6F9] active:scale-95 transition-transform shadow-sm"
                            >
                                <Printer className="w-4 h-4" />
                                <span>Cetak</span>
                            </Button>
                            <Button
                                onClick={handleDownloadPdf}
                                className="gap-1.5 h-10 px-3 sm:px-4 text-xs sm:text-sm font-semibold bg-gradient-to-r from-[#125D72] to-[#14A2BA] hover:from-[#14A2BA] hover:to-[#125D72] text-white shadow-lg shadow-[#14A2BA]/20 active:scale-95 transition-transform"
                            >
                                <Download className="w-4 h-4" />
                                <span>Unduh PDF</span>
                            </Button>
                        </PageReveal>

                        {/* ======================================================== */}
                        {/* 21ST.DEV INTEGRATION: SHINEBORDER LASER SCAN VISITOR BADGE */}
                        {/* ======================================================== */}
                        <div ref={ticketRef} className="w-full animate-pln-scale-in" style={{ animationDelay: '180ms' }}>
                            <ShineBorder
                                borderWidth={2}
                                duration={3.5}
                                gradient={zoneTheme.shineGradient}
                                className={`w-full rounded-3xl ${zoneTheme.badgeWrapperClass}`}
                            >
                                <Card className="relative h-full rounded-3xl border-0 ring-0 bg-transparent overflow-hidden text-zinc-900 dark:text-zinc-100">

                                    {/* Zone Color Classification Strip */}
                                    <div className={`px-4 py-2.5 flex items-center justify-between gap-2 ${zoneTheme.bannerStripClass}`}>
                                        <span className="text-[11px] font-black tracking-wider uppercase truncate">
                                            {zoneTheme.cardTitle}
                                        </span>
                                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-black/20 uppercase shrink-0">
                                            {zoneTheme.vitalStatus}
                                        </span>
                                    </div>

                                    {/* Badge Top Header with Official PLN Dual Logos */}
                                    <CardHeader className={`p-5 sm:p-6 pb-4 ${zoneTheme.headerBgClass}`}>
                                        {/* Dual Logo Row */}
                                        <div className="flex items-center justify-between pb-3 border-b border-[#D9D9D9] dark:border-white/10">
                                            <div className="flex items-center gap-2 sm:gap-2.5">
                                                <img
                                                    src="/images/Logo_PLN.png"
                                                    alt="PLN"
                                                    className="h-8 w-auto object-contain"
                                                />
                                                <div className="h-6 w-px bg-[#D9D9D9] dark:bg-white/20" />
                                                <img
                                                    src={resolvedLocation?.logo_url || '/images/Logo_UPT_Manado.png'}
                                                    alt={locationTitle}
                                                    className="h-7 w-auto object-contain"
                                                />
                                            </div>
                                            <Badge className={`gap-1.5 px-2.5 py-0.5 text-[10px] font-bold border ${zoneTheme.pillClass}`}>
                                                <span className={`size-2 rounded-full ${zoneTheme.dotClass}`} />
                                                {zoneTheme.shortLabel.toUpperCase()}
                                            </Badge>
                                        </div>

                                        {/* Badge Verification Row */}
                                        <div className="flex items-center justify-between pt-3">
                                            <div className="flex items-center gap-2.5">
                                                <div className="size-8 rounded-lg bg-[#E7F6F9] dark:bg-[#14A2BA]/15 border border-[#14A2BA]/40 flex items-center justify-center text-[#125D72] dark:text-[#14A2BA]">
                                                    <Fingerprint className="size-4" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-[#125D72] dark:text-white tracking-tight">
                                                        {locationTitle}
                                                    </p>
                                                    <p className="text-[10px] text-[#14A2BA] dark:text-[#E7F6F9]/75 font-medium">
                                                        {isSubstation ? `${resolvedLocation?.ultg || 'PT PLN (Persero) UPT Manado'} • Terverifikasi` : 'Tanda Tangan Digital Sah Terverifikasi'}
                                                    </p>
                                                </div>
                                            </div>
                                            {visit.status === 'checked_out' ? (
                                                <span className="text-[10px] font-mono font-bold text-[#125D72] dark:text-[#E7F6F9] flex items-center gap-1 bg-white dark:bg-[#072530] border border-[#D9D9D9] dark:border-[#125D72] px-2.5 py-0.5 rounded-full">
                                                    <CheckCircle2 className="size-3 text-emerald-500 dark:text-emerald-400" />
                                                    Checked Out
                                                </span>
                                            ) : (
                                                <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                                                    <span className="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                                    Checked In
                                                </span>
                                            )}
                                        </div>
                                    </CardHeader>

                                    {/* Badge Main Body */}
                                    <CardContent className="p-5 sm:p-6 flex flex-col gap-5">

                                        {/* Visitor Identity with Optional Selfie (Clickable for Full Details) */}
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => setIsDetailModalOpen(true)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    setIsDetailModalOpen(true);
                                                }
                                            }}
                                            className="p-4 rounded-2xl bg-[#E7F6F9]/55 dark:bg-[#072530]/80 border border-[#D9D9D9] dark:border-[#125D72] hover:border-[#14A2BA] dark:hover:border-[#14A2BA] transition-all cursor-pointer group"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                {visit.selfie_base64 && (
                                                    <img
                                                        src={visit.selfie_base64}
                                                        alt={`Swafoto ${visit.visitor_name}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedMemberPreview({
                                                                index: 0,
                                                                name: visit.visitor_name,
                                                                is_leader: true,
                                                                selfie_base64: visit.selfie_base64,
                                                                signature_base64: visit.signature_base64,
                                                            });
                                                        }}
                                                        title="Ketuk untuk perbesar swafoto"
                                                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-[#14A2BA] dark:border-[#EFE62F]/60 shadow-sm shrink-0 bg-zinc-900 hover:scale-105 transition-transform"
                                                    />
                                                )}
                                                <div className="min-w-0 flex-1">
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block mb-0.5">
                                                        Nama Pengunjung / PIC
                                                    </span>
                                                    <p className="text-base sm:text-lg font-extrabold text-[#125D72] dark:text-white leading-snug break-words">
                                                        {visit.visitor_name}
                                                    </p>
                                                    <p className="text-xs text-zinc-600 dark:text-zinc-300 font-medium break-words mt-0.5">
                                                        {visit.institution}
                                                    </p>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 block uppercase">
                                                        ID Tiket
                                                    </span>
                                                    <span className="text-xs font-mono font-bold text-[#125D72] dark:text-white bg-white dark:bg-[#061E27] px-2.5 py-1 rounded-lg border border-[#D9D9D9] dark:border-[#125D72] inline-block mt-0.5 shadow-sm">
                                                        #{visit.ticket_code}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="mt-2.5 pt-2 border-t border-[#D9D9D9]/70 dark:border-[#125D72]/70 flex items-center justify-between text-[10px] text-[#14A2BA] font-semibold">
                                                <span>Ketuk kartu atau foto untuk lihat bukti lengkap</span>
                                                <Eye className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                                            </div>
                                        </div>

                                        {/* Zone Classification Info Box */}
                                        <div className={`p-3.5 rounded-2xl border ${zoneTheme.accentBorderClass} flex items-start gap-3`}>
                                            <span className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${zoneTheme.dotClass}`} />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className={`text-xs font-extrabold ${zoneTheme.accentTextClass}`}>
                                                        {zoneTheme.label}
                                                    </span>
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${zoneTheme.pillClass}`}>
                                                        {zoneTheme.riskLabel}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-1 leading-snug">
                                                    {zoneTheme.accessNote}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Active Check-Out Trigger OR Departure Verification Stamp */}
                                        {visit.status === 'checked_in' ? (
                                            <div className="p-3.5 rounded-2xl bg-[#EFE62F]/20 dark:bg-[#EFE62F]/10 border border-amber-300 dark:border-[#EFE62F]/35 text-center space-y-2">
                                                <div className="flex items-center justify-between text-xs px-1">
                                                    <span className="text-[#125D72] dark:text-[#EFE62F] font-bold flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F] animate-pulse" />
                                                        Kunjungan Berlangsung ({calculateDuration()})
                                                    </span>
                                                    <span className="text-[10px] text-zinc-600 dark:text-zinc-400 font-mono font-semibold">
                                                        #{visit.ticket_code}
                                                    </span>
                                                </div>
                                                <Link
                                                    href={checkOutHref}
                                                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EFE62F] hover:bg-[#e5dc1f] text-[#125D72] font-black text-xs sm:text-sm shadow-md shadow-[#EFE62F]/25 ring-2 ring-[#125D72]/20 dark:ring-[#EFE62F]/40 transition-all hover:scale-[1.01]"
                                                >
                                                    <LogOut className="w-4 h-4 text-[#125D72]" />
                                                    <span>Selesaikan Kunjungan (Check-Out Mandiri)</span>
                                                </Link>
                                                <p className="text-[10px] text-zinc-600 dark:text-zinc-400">
                                                    *Tekan tombol ini saat keluar, atau scan QR Code di Pos Security.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/50 text-center space-y-1.5 shadow-sm">
                                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-black uppercase tracking-wider">
                                                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                                    <span>IZIN KELUAR RESMI TERVERIFIKASI</span>
                                                </div>
                                                <p className="text-xs text-emerald-950 dark:text-white font-extrabold">
                                                    Check-Out: {formattedCheckOutTime} WITA • Durasi: {calculateDuration()}
                                                </p>
                                                <p className="text-[11px] text-emerald-800 dark:text-emerald-300/80 leading-relaxed">
                                                    Harap perlihatkan layar E-Badge ini kepada Petugas Security di Gerbang Keluar {locationTitle} sebelum meninggalkan lokasi.
                                                </p>
                                            </div>
                                        )}

                                        {/* Security & Access Grid (2x2 Matrix) */}
                                        <div className="grid grid-cols-2 gap-2.5">
                                            <div className="rounded-xl bg-[#E7F6F9]/45 dark:bg-[#072530]/75 border border-[#D9D9D9] dark:border-[#125D72] p-3">
                                                <p className="text-[11px] font-semibold text-[#14A2BA] uppercase tracking-wider">
                                                    Waktu Masuk
                                                </p>
                                                <p className="text-sm font-bold text-[#125D72] dark:text-white mt-1">
                                                    {formattedTime} WITA
                                                </p>
                                                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                                                    {formattedDate}
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setIsDetailModalOpen(true)}
                                                className="rounded-xl bg-[#E7F6F9]/45 dark:bg-[#072530]/75 border border-[#D9D9D9] dark:border-[#125D72] hover:border-[#14A2BA] p-3 text-left transition-all cursor-pointer"
                                                title="Ketuk untuk lihat informasi lengkap"
                                            >
                                                <p className="text-[11px] font-semibold text-[#14A2BA] uppercase tracking-wider flex items-center justify-between gap-1">
                                                    <span>
                                                        {visit.destination_person
                                                            ? (isSubstation ? 'Menemui / TL GI' : 'Menemui / Divisi')
                                                            : (isSubstation ? 'TL Gardu Induk' : 'Divisi Dituju')}
                                                    </span>
                                                    <Eye className="w-3 h-3 shrink-0" />
                                                </p>
                                                <p className="text-xs font-bold text-[#125D72] dark:text-white mt-1 truncate" title={visit.destination_person ? `Menemui: ${visit.destination_person}` : (visit.division?.division_name || '-')}>
                                                    {visit.destination_person ? `Menemui: ${visit.destination_person}` : (visit.division ? visit.division.division_name : '-')}
                                                </p>
                                                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                                                    {visit.destination_person ? (visit.division?.division_name || 'Personal') : (visit.division?.room_location || 'Gedung Utama')}
                                                </p>
                                            </button>

                                            <div className="rounded-xl bg-[#E7F6F9]/45 dark:bg-[#072530]/75 border border-[#D9D9D9] dark:border-[#125D72] p-3">
                                                <p className="text-[11px] font-semibold text-[#14A2BA] uppercase tracking-wider">
                                                    Jumlah Tamu
                                                </p>
                                                <p className="text-xs font-bold text-[#125D72] dark:text-white mt-1">
                                                    {visit.visitor_count} Orang
                                                </p>
                                                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                                                    {visit.visitor_count > 1 ? 'Kunjungan Rombongan' : 'Kunjungan Individu'}
                                                </p>
                                            </div>

                                            <div className="rounded-xl bg-[#E7F6F9]/45 dark:bg-[#072530]/75 border border-[#D9D9D9] dark:border-[#125D72] p-3">
                                                <p className="text-[11px] font-semibold text-[#14A2BA] uppercase tracking-wider">
                                                    Status Kunjungan
                                                </p>
                                                {visit.status === 'checked_out' ? (
                                                    <div>
                                                        <div className="flex items-center gap-1.5 mt-1">
                                                            <CheckCircle2 className="size-3.5 text-emerald-500 dark:text-emerald-400" />
                                                            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                                Checked Out
                                                            </p>
                                                        </div>
                                                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                                                            Keluar: {formattedCheckOutTime} WITA
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <div className="flex items-center gap-1.5 mt-1">
                                                            <span className="size-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                                            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                                Diizinkan Masuk
                                                            </p>
                                                        </div>
                                                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                                                            Checked In
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Purpose Box */}
                                        <div className="rounded-xl bg-[#E7F6F9]/45 dark:bg-[#072530]/60 border border-[#D9D9D9] dark:border-[#125D72] p-3">
                                            <p className="text-[11px] font-semibold text-[#14A2BA] uppercase tracking-wider mb-1">
                                                Keperluan Kunjungan
                                            </p>
                                            <p className="text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed">
                                                {visit.purpose}
                                            </p>
                                        </div>

                                        {/* Laser Scan Verification Success Banner */}
                                        <div className="flex items-center gap-2.5 rounded-xl border border-[#14A2BA]/35 bg-[#E7F6F9] dark:bg-[#14A2BA]/10 px-4 py-3">
                                            <ShieldCheck className="size-4 text-[#125D72] dark:text-[#14A2BA] shrink-0" />
                                            <p className="text-xs text-[#125D72] dark:text-[#E7F6F9] font-semibold leading-tight">
                                                Verifikasi Komplit — Akses masuk gedung diotorisasi secara digital
                                            </p>
                                        </div>

                                        {/* ========================================================= */}
                                        {/* DAFTAR NAMA & TANDA TANGAN TIAP ANGGOTA ROMBONGAN         */}
                                        {/* ========================================================= */}
                                        <div className="space-y-3 pt-2 border-t border-[#D9D9D9] dark:border-[#125D72]">
                                            <div className="flex items-center justify-between">
                                                <p className="text-[11px] font-bold text-[#125D72] dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                                                    <PenTool className="size-3.5 text-[#14A2BA]" />
                                                    <span>Tanda Tangan Pengunjung ({membersList.length} Orang)</span>
                                                </p>
                                                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                                    Direct Canvas
                                                </span>
                                            </div>

                                            <div className="space-y-2.5">
                                                {membersList.map((m, idx) => {
                                                    const memberSelfie = m.selfie_base64 || (m.is_leader ? visit.selfie_base64 : null);
                                                    return (
                                                        <button
                                                            key={idx}
                                                            type="button"
                                                            onClick={() =>
                                                                setSelectedMemberPreview({
                                                                    index: idx,
                                                                    name: m.name,
                                                                    is_leader: m.is_leader,
                                                                    selfie_base64: memberSelfie,
                                                                    signature_base64: m.signature_base64,
                                                                })
                                                            }
                                                            className="w-full text-left p-3 rounded-2xl bg-[#E7F6F9]/55 dark:bg-[#072530]/75 border border-[#D9D9D9] dark:border-[#125D72] hover:border-[#14A2BA] dark:hover:border-[#14A2BA] flex items-center justify-between gap-3 shadow-sm transition-all cursor-pointer active:scale-[0.99]"
                                                        >
                                                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                                {memberSelfie && (
                                                                    <img
                                                                        src={memberSelfie}
                                                                        alt={`Swafoto ${m.name}`}
                                                                        className="w-11 h-11 rounded-xl object-cover border border-[#14A2BA] shrink-0 bg-zinc-900"
                                                                    />
                                                                )}
                                                                <div className="min-w-0 flex-1">
                                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EFE62F] text-[#125D72] dark:bg-[#125D72] dark:text-white shrink-0">
                                                                            #{idx + 1}
                                                                        </span>
                                                                        <p className="text-xs font-bold text-[#125D72] dark:text-white break-words">
                                                                            {m.name}
                                                                        </p>
                                                                    </div>
                                                                    <p className="text-[10px] text-[#14A2BA] font-semibold mt-0.5 flex items-center gap-1">
                                                                        <span>{m.is_leader ? 'Ketua' : 'Anggota'} • Ketuk untuk perbesar</span>
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            {/* Individual Signature Preview Box (White Background with Dark Ink) */}
                                                            <div className="w-24 sm:w-28 h-12 bg-white rounded-xl border border-[#D9D9D9] p-1 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-sm">
                                                                {m.signature_base64 ? (
                                                                    <img
                                                                        src={m.signature_base64}
                                                                        alt={`TTD ${m.name}`}
                                                                        className="max-h-full max-w-full object-contain"
                                                                    />
                                                                ) : (
                                                                    <span className="text-[10px] text-zinc-400 italic">Tanpa TTD</span>
                                                                )}
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Action Buttons inside card */}
                                        <div className="space-y-2.5 print:hidden">
                                            <Button
                                                type="button"
                                                onClick={() => setIsDetailModalOpen(true)}
                                                className="w-full gap-2 h-10 bg-[#125D72] hover:bg-[#14A2BA] text-white text-xs font-bold shadow-sm"
                                            >
                                                <Eye className="size-4 text-[#EFE62F]" />
                                                Lihat Detail Lengkap & Bukti Kunjungan
                                            </Button>

                                            <Button
                                                variant="outline"
                                                onClick={handleDownloadPdf}
                                                className="w-full gap-2 h-10 border-[#D9D9D9] dark:border-[#125D72] bg-[#E7F6F9]/60 hover:bg-[#E7F6F9] dark:bg-[#072530] dark:hover:bg-[#125D72] text-[#125D72] dark:text-[#E7F6F9] text-xs font-semibold"
                                            >
                                                <Lock className="size-4 text-[#14A2BA]" />
                                                Simpan E-Badge Resmi ({membersList.length} Tanda Tangan)
                                            </Button>
                                        </div>

                                    </CardContent>
                                </Card>
                            </ShineBorder>
                        </div>

                    </div>
                </main>
            </div>

            {/* ================================================================ */}
            {/* MODAL DETAIL LENGKAP & BUKTI KUNJUNGAN (UNTUK PETUGAS SECURITY)  */}
            {/* ================================================================ */}
            {isDetailModalOpen && (
                <div
                    onClick={() => setIsDetailModalOpen(false)}
                    className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#125D72]/55 dark:bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white dark:bg-[#0B3543] border-2 border-[#14A2BA]/50 rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
                    >
                        <div className="h-1.5 w-full pln-ribbon-flow shrink-0" />

                        <div className="p-4 sm:p-5 border-b border-[#D9D9D9] dark:border-[#125D72] bg-[#E7F6F9] dark:bg-[#072530] flex items-center justify-between gap-3">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block">
                                    Bukti Informasi Registrasi Tamu
                                </span>
                                <h3 className="text-base sm:text-lg font-extrabold text-[#125D72] dark:text-white">
                                    Detail Kunjungan #{visit.ticket_code}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsDetailModalOpen(false)}
                                className="p-2 rounded-xl bg-white dark:bg-[#0B3543] border border-[#D9D9D9] dark:border-[#125D72] text-[#125D72] dark:text-[#E7F6F9] hover:text-rose-600 transition-colors"
                                aria-label="Tutup detail kunjungan"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-left">
                            {/* Identitas Lengkap */}
                            <div className="p-3.5 rounded-2xl bg-[#E7F6F9]/60 dark:bg-[#072530]/80 border border-[#D9D9D9] dark:border-[#125D72] space-y-2.5">
                                <div className="flex items-start gap-3">
                                    {visit.selfie_base64 && (
                                        <img
                                            src={visit.selfie_base64}
                                            alt={`Swafoto ${visit.visitor_name}`}
                                            className="w-16 h-16 rounded-2xl object-cover border-2 border-[#14A2BA] shrink-0 bg-zinc-900"
                                        />
                                    )}
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block">
                                            Nama Lengkap PIC / Ketua
                                        </span>
                                        <p className="text-sm sm:text-base font-extrabold text-[#125D72] dark:text-white break-words">
                                            {visit.visitor_name}
                                        </p>
                                        <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium break-words">
                                            Instansi: {visit.institution}
                                        </p>
                                        {visit.phone_number && (
                                            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-mono flex items-center gap-1.5">
                                                <Phone className="w-3.5 h-3.5 text-[#14A2BA]" />
                                                <span>{visit.phone_number}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Tujuan, Zona, Waktu & Keperluan Lengkap */}
                            <div className="grid grid-cols-1 gap-2.5 text-xs">
                                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#072530]/70 border border-[#D9D9D9] dark:border-[#125D72]">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block">
                                        {visit.destination_person
                                            ? 'Pejabat / Orang yang Ditemui'
                                            : (isSubstation ? 'TL Gardu Induk yang Dituju' : 'Divisi / Lokasi Tujuan')}
                                    </span>
                                    <p className="font-bold text-[#125D72] dark:text-white mt-0.5 break-words">
                                        {visit.destination_person
                                            ? `Menemui: ${visit.destination_person}`
                                            : (visit.division?.division_name || '-')}
                                    </p>
                                    {visit.division && (visit.destination_person || visit.division.room_location) && (
                                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5 break-words">
                                            {visit.destination_person
                                                ? `${visit.division.division_name}${visit.division.room_location ? ` — ${visit.division.room_location}` : ''}`
                                                : visit.division.room_location}
                                        </p>
                                    )}
                                </div>

                                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#072530]/70 border border-[#D9D9D9] dark:border-[#125D72]">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block">
                                        Keperluan / Agenda Kunjungan
                                    </span>
                                    <p className="text-zinc-800 dark:text-zinc-200 mt-0.5 leading-relaxed break-words">
                                        {visit.purpose}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#072530]/70 border border-[#D9D9D9] dark:border-[#125D72]">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block">
                                            Waktu Masuk
                                        </span>
                                        <p className="font-bold text-[#125D72] dark:text-white mt-0.5">
                                            {formattedTime} WITA
                                        </p>
                                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                            {formattedDate}
                                        </p>
                                    </div>
                                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#072530]/70 border border-[#D9D9D9] dark:border-[#125D72]">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block">
                                            Zona & Status
                                        </span>
                                        <p className={`font-bold mt-0.5 ${zoneTheme.accentTextClass}`}>
                                            {zoneTheme.label}
                                        </p>
                                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                            {visit.status === 'checked_out' ? `Check-Out: ${formattedCheckOutTime} WITA` : `Aktif • ${calculateDuration()}`}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Daftar Lengkap Anggota + Swafoto + Tanda Tangan */}
                            <div className="space-y-2.5">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#125D72] dark:text-[#14A2BA] block">
                                    Bukti Swafoto & Tanda Tangan ({membersList.length} Orang)
                                </span>
                                {membersList.map((m, idx) => {
                                    const memberSelfie = m.selfie_base64 || (m.is_leader ? visit.selfie_base64 : null);
                                    return (
                                        <div
                                            key={idx}
                                            className="p-3 rounded-2xl bg-[#E7F6F9]/55 dark:bg-[#072530]/80 border border-[#D9D9D9] dark:border-[#125D72] space-y-2.5"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EFE62F] text-[#125D72] shrink-0">
                                                        #{idx + 1}
                                                    </span>
                                                    <p className="text-xs sm:text-sm font-bold text-[#125D72] dark:text-white break-words">
                                                        {m.name}
                                                    </p>
                                                </div>
                                                <span className="text-[10px] font-semibold text-[#14A2BA] shrink-0">
                                                    {m.is_leader ? 'Ketua' : 'Anggota'}
                                                </span>
                                            </div>

                                            <div className="flex items-stretch gap-2.5">
                                                {memberSelfie && (
                                                    <img
                                                        src={memberSelfie}
                                                        alt={`Swafoto ${m.name}`}
                                                        className="w-24 h-24 rounded-xl object-cover border border-[#14A2BA] shrink-0 bg-zinc-900"
                                                    />
                                                )}
                                                <div className="flex-1 min-h-[6rem] bg-white rounded-xl border border-[#D9D9D9] p-2 flex items-center justify-center overflow-hidden">
                                                    {m.signature_base64 ? (
                                                        <img
                                                            src={m.signature_base64}
                                                            alt={`TTD ${m.name}`}
                                                            className="max-h-24 max-w-full object-contain"
                                                        />
                                                    ) : (
                                                        <span className="text-[10px] text-zinc-400 italic">Tanpa TTD</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="p-4 border-t border-[#D9D9D9] dark:border-[#125D72] bg-[#E7F6F9] dark:bg-[#072530]">
                            <button
                                type="button"
                                onClick={() => setIsDetailModalOpen(false)}
                                className="w-full py-2.5 rounded-xl bg-[#125D72] hover:bg-[#14A2BA] text-white text-xs font-bold transition-colors"
                            >
                                Tutup Detail Kunjungan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ================================================================ */}
            {/* MODAL ZOOM BUKTI ANGGOTA / SWAFOTO                               */}
            {/* ================================================================ */}
            {selectedMemberPreview && (
                <div
                    onClick={() => setSelectedMemberPreview(null)}
                    className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#125D72]/55 dark:bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white dark:bg-[#0B3543] border-2 border-[#14A2BA]/50 rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
                    >
                        <div className="h-1.5 w-full pln-ribbon-flow" />
                        <div className="p-4 sm:p-5 space-y-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block">
                                        Tamu #{selectedMemberPreview.index + 1} • {selectedMemberPreview.is_leader ? 'Ketua Rombongan' : 'Anggota Rombongan'}
                                    </span>
                                    <h3 className="text-base font-extrabold text-[#125D72] dark:text-white break-words mt-0.5">
                                        {selectedMemberPreview.name}
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedMemberPreview(null)}
                                    className="p-1.5 rounded-xl bg-[#E7F6F9] dark:bg-[#072530] text-[#125D72] dark:text-[#E7F6F9] hover:text-rose-600 transition-colors shrink-0"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {selectedMemberPreview.selfie_base64 && (
                                <div className="rounded-2xl overflow-hidden border-2 border-[#14A2BA] bg-zinc-900 shadow-sm">
                                    <img
                                        src={selectedMemberPreview.selfie_base64}
                                        alt={`Swafoto ${selectedMemberPreview.name}`}
                                        className="w-full max-h-72 object-cover"
                                    />
                                </div>
                            )}

                            <div className="space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#14A2BA] block">
                                    Tanda Tangan Digital Sah
                                </span>
                                <div className="w-full h-28 bg-white rounded-2xl border border-[#D9D9D9] p-2 flex items-center justify-center overflow-hidden">
                                    {selectedMemberPreview.signature_base64 ? (
                                        <img
                                            src={selectedMemberPreview.signature_base64}
                                            alt={`TTD ${selectedMemberPreview.name}`}
                                            className="max-h-full max-w-full object-contain"
                                        />
                                    ) : (
                                        <span className="text-xs text-zinc-400 italic">Tanpa TTD</span>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedMemberPreview(null)}
                                className="w-full py-2.5 rounded-xl bg-[#125D72] hover:bg-[#14A2BA] text-white text-xs font-bold transition-colors"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
