import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Division, OfficeLocation, SiteSetting, VisitZone } from '@/types';
import { VISIT_ZONE_LIST } from '@/lib/zones';
import SignaturePad from '@/Components/SignaturePad';
import SelfieCapture from '@/Components/SelfieCapture';
import {
    Building2,
    ArrowLeft,
    User,
    Briefcase,
    Phone,
    MapPin,
    Users,
    FileText,
    Send,
    AlertCircle,
    ShieldCheck,
    CheckCircle2,
    Clock,
    Calendar,
    Sparkles,
    UserPlus,
    Trash2,
    PenTool,
    Zap,
    Eye,
    X,
    Ticket as TicketIcon,
    Camera
} from 'lucide-react';
import PlnBrandHeader from '@/Components/PlnBrandHeader';
import SecurityInductionModal, { InductionZoneKey } from '@/Components/SecurityInductionModal';
import ActiveBadgeBanner from '@/Components/ActiveBadgeBanner';
import FindBadgeModal from '@/Components/FindBadgeModal';
import PageReveal from '@/Components/PageReveal';
import { getActiveBadge } from '@/lib/activeBadge';
import { handleSpotlightMove } from '@/lib/spotlight';
import { ThemeToggleButton } from '@/lib/theme';

interface CheckInProps {
    setting: SiteSetting;
    divisions: Division[];
    location?: OfficeLocation;
}

interface MemberItem {
    name: string;
    signature_base64: string;
    selfie_base64: string;
}

export default function CheckIn({ setting, divisions, location }: CheckInProps) {
    const isSubstation = Boolean(location && !location.is_head_office);
    const locationTitle = isSubstation && location ? location.name : 'PT PLN (Persero) UPT Manado';
    const headerSubtitle = isSubstation && location
        ? (location.ultg && location.ultg !== location.name ? `${location.name} • ${location.ultg}` : location.name)
        : 'Unit Pelaksana Transmisi Manado';
    const welcomeHref = isSubstation && location ? route('guest.gi.welcome', location.slug) : route('guest.welcome');
    const storeActionRoute = isSubstation && location ? route('guest.gi.check-in.store', location.slug) : route('guest.check-in.store');
    const { data, setData, post, processing, errors } = useForm<{
        visitor_name: string;
        institution: string;
        phone_number: string;
        division_id: string;
        destination_person: string;
        visit_zone: '' | VisitZone;
        visitor_count: number;
        purpose: string;
        signature_base64: string;
        selfie_base64: string;
        members: MemberItem[];
    }>({
        visitor_name: '',
        institution: '',
        phone_number: '',
        division_id: '',
        destination_person: '',
        visit_zone: '',
        visitor_count: 1,
        purpose: '',
        signature_base64: '',
        selfie_base64: '',
        members: [
            { name: '', signature_base64: '', selfie_base64: '' }
        ],
    });

    const selectedDivision = divisions.find((d) => d.id.toString() === data.division_id.toString());
    const isCustomPerson = selectedDivision ? selectedDivision.division_name.toLowerCase().includes('lainnya') : false;

    const [clientError, setClientError] = useState<string | null>(null);
    const [currentTime, setCurrentTime] = useState<string>('');
    const [inductionAgreed, setInductionAgreed] = useState<boolean>(false);
    const [isInductionModalOpen, setIsInductionModalOpen] = useState<boolean>(false);
    const [selectedZoneForModal, setSelectedZoneForModal] = useState<InductionZoneKey>('merah');
    const [isFindBadgeOpen, setIsFindBadgeOpen] = useState<boolean>(false);
    const [hasActiveBadge, setHasActiveBadge] = useState<boolean>(false);

    useEffect(() => {
        setHasActiveBadge(!!getActiveBadge(location?.slug ?? null));
    }, [location?.slug]);

    const handleOpenZoneModal = (zoneKey: InductionZoneKey) => {
        setSelectedZoneForModal(zoneKey);
        setIsInductionModalOpen(true);
    };

    // Real-time clock for check-in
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

    // Sync members array when visitor_count is updated
    const handleVisitorCountChange = (newCount: number) => {
        const count = Math.max(1, Math.min(50, newCount));
        const currentMembers = [...data.members];

        if (count > currentMembers.length) {
            // Add new empty member slots
            for (let i = currentMembers.length; i < count; i++) {
                currentMembers.push({ name: '', signature_base64: '', selfie_base64: '' });
            }
        } else if (count < currentMembers.length) {
            // Trim slots
            currentMembers.splice(count);
        }

        setData((prev) => ({
            ...prev,
            visitor_count: count,
            members: currentMembers,
        }));
    };

    // Update single member name
    const handleMemberNameChange = (index: number, name: string) => {
        const updated = [...data.members];
        updated[index].name = name;

        setData((prev) => ({
            ...prev,
            members: updated,
            visitor_name: index === 0 ? name : prev.visitor_name,
        }));
    };

    // Update single member signature
    const handleMemberSignatureChange = (index: number, signatureBase64: string) => {
        const updated = [...data.members];
        updated[index].signature_base64 = signatureBase64;

        setData((prev) => ({
            ...prev,
            members: updated,
            signature_base64: index === 0 ? signatureBase64 : prev.signature_base64,
        }));

        if (signatureBase64) {
            setClientError(null);
        }
    };

    // Update single member selfie
    const handleMemberSelfieChange = (index: number, selfieBase64: string) => {
        const updated = [...data.members];
        updated[index].selfie_base64 = selfieBase64;

        setData((prev) => ({
            ...prev,
            members: updated,
            selfie_base64: index === 0 ? selfieBase64 : prev.selfie_base64,
        }));

        if (selfieBase64) {
            setClientError(null);
        }
    };

    // Add another member
    const handleAddMember = () => {
        handleVisitorCountChange(data.visitor_count + 1);
    };

    // Remove specific member
    const handleRemoveMember = (indexToRemove: number) => {
        if (data.visitor_count <= 1) return;
        const updated = data.members.filter((_, idx) => idx !== indexToRemove);
        setData((prev) => ({
            ...prev,
            visitor_count: updated.length,
            members: updated,
            visitor_name: updated[0]?.name || '',
            signature_base64: updated[0]?.signature_base64 || '',
            selfie_base64: updated[0]?.selfie_base64 || '',
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setClientError(null);

        // Validate division / TL Gardu Induk selection
        if (!data.division_id) {
            setClientError(
                isSubstation
                    ? 'Mohon pilih TL Gardu Induk yang dituju terlebih dahulu!'
                    : 'Mohon pilih divisi atau pejabat yang dituju terlebih dahulu!'
            );
            const el = document.getElementById('division-select');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // Validate destination person if 'Lainnya' division is selected
        if (isCustomPerson && !data.destination_person.trim()) {
            setClientError('Mohon sebutkan nama orang atau pegawai yang ingin Anda temui!');
            const el = document.getElementById('destination-person-input');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // Validate Visit Zone selection
        if (!data.visit_zone) {
            setClientError('Mohon pilih zona yang akan Anda kunjungi terlebih dahulu!');
            const el = document.getElementById('visit-zone-section');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // Acceptance Criteria: Validate every member's name and direct signature
        for (let i = 0; i < data.members.length; i++) {
            const member = data.members[i];
            const memberLabel = i === 0
                ? 'Tamu #1 (Ketua Rombongan)'
                : `Tamu #${i + 1}`;

            if (!member.name.trim()) {
                setClientError(`Mohon isi nama lengkap untuk ${memberLabel}!`);
                const el = document.getElementById(`member-name-input-${i}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }

            if (!member.signature_base64 || member.signature_base64.trim().length < 50) {
                setClientError(`Harap bubuhkan tanda tangan digital milik ${member.name || memberLabel} pada kanvas yang disediakan!`);
                const el = document.getElementById(`member-signature-section-${i}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }

            if (!member.selfie_base64) {
                setClientError(`Mohon ambil swafoto milik ${member.name || memberLabel} terlebih dahulu sebagai verifikasi identitas!`);
                const el = document.getElementById(`member-selfie-section-${i}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }
        }

        // Validate Security Induction agreement
        if (setting.is_security_induction_active !== false && !inductionAgreed) {
            setClientError('Mohon baca dan centang persetujuan Security Induction PT PLN (Persero) UPT Manado terlebih dahulu sebelum mengirim pendaftaran!');
            const el = document.getElementById('security-induction-section');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        post(storeActionRoute, {
            onError: (err) => {
                const firstError = Object.values(err)[0];
                if (firstError) {
                    setClientError(firstError as string);
                }
            },
        });
    };

    return (
        <>
            <Head title={`SINTESA: Registrasi Tamu - ${locationTitle}`} />

            <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#E7F6F9] dark:bg-[#082732] text-[#125D72] dark:text-[#E7F6F9] flex flex-col relative selection:bg-[#14A2BA] selection:text-white pb-20 transition-colors duration-300">
                {/* PLN Palette Top Gradient Ribbon */}
                <div className="h-1.5 w-full pln-ribbon-flow relative z-20" />

                {/* Background Effects (Strictly clipped inside container) */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {/* Ice Cyan + White Soft Wash for Light Theme */}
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
                    <div className="absolute top-0 right-1/4 w-64 h-64 sm:w-[450px] sm:h-[450px] rounded-full bg-[#14A2BA]/20 dark:bg-[#14A2BA]/15 blur-[72px] sm:blur-[130px] transform-gpu" />
                    <div className="absolute bottom-1/4 left-10 w-60 h-60 sm:w-[380px] sm:h-[380px] rounded-full bg-[#EFE62F]/35 dark:bg-[#EFE62F]/10 blur-[72px] sm:blur-[120px] transform-gpu" />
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

                {/* Form Main Container */}
                <main className="relative z-10 flex-1 py-8 sm:py-12 px-4 sm:px-6">
                    <div className="max-w-2xl mx-auto">

                        {/* Title Card */}
                        <PageReveal delay={80} className="mb-6 text-center sm:text-left">
                            <div className="inline-flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2.5">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#125D72] text-[#EFE62F] dark:bg-[#EFE62F] dark:text-[#125D72] text-xs font-black tracking-wider uppercase shadow-sm">
                                    <Zap className="w-3.5 h-3.5" />
                                    <span>SINTESA</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE62F] text-[#125D72] dark:bg-[#14A2BA]/15 dark:text-[#E7F6F9] border border-[#EFE62F] dark:border-[#14A2BA]/40 text-xs font-extrabold shadow-sm">
                                    <span>{locationTitle} • Registrasi Kunjungan</span>
                                </span>
                            </div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#14A2BA] dark:text-[#EFE62F]/85 mb-1">
                                Sistem Informasi Tamu Elektronik &amp; Security Access
                            </p>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#125D72] dark:text-white tracking-tight">
                                Formulir Registrasi Tamu
                            </h1>
                            <p className="text-xs sm:text-sm text-zinc-600 dark:text-[#E7F6F9]/75 mt-1">
                                Waktu masuk otomatis tercatat sesuai jam saat ini. Lengkapi identitas dan tanda tangan masing-masing orang.
                            </p>

                            {/* Realtime Timestamp Badge & Find Existing Badge Trigger */}
                            <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#0B3543]/85 border border-[#D9D9D9] dark:border-[#125D72] text-xs font-medium text-[#125D72] dark:text-[#E7F6F9] shadow-sm">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                    <span className="text-zinc-500 dark:text-[#E7F6F9]/80">Waktu Masuk Real-Time:</span>
                                    <span className="font-mono font-bold text-[#125D72] dark:text-white">{currentTime || '...'}</span>
                                    <span className="text-[#14A2BA] hidden sm:inline">• {todayFormatted}</span>
                                </div>

                                {!hasActiveBadge && (
                                    <button
                                        type="button"
                                        onClick={() => setIsFindBadgeOpen(true)}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#E7F6F9] hover:bg-[#14A2BA]/15 dark:bg-[#0B3543]/85 dark:hover:bg-[#125D72] border border-[#14A2BA]/40 text-xs font-semibold text-[#125D72] dark:text-[#E7F6F9] dark:hover:text-white transition-all active:scale-95 shadow-sm"
                                    >
                                        <TicketIcon className="w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F]" />
                                        <span>Sudah daftar? Buka E-Badge Saya</span>
                                    </button>
                                )}
                            </div>
                        </PageReveal>

                        {/* Active Saved E-Badge Banner */}
                        <PageReveal delay={180}>
                            <ActiveBadgeBanner
                                className="mb-5"
                                location={location}
                                onDismiss={() => setHasActiveBadge(false)}
                            />
                        </PageReveal>

                        {/* Validation Alert */}
                        {clientError && (
                            <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800/80 text-rose-800 dark:text-rose-200 text-sm flex items-start gap-3 shadow-lg animate-shake">
                                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="font-semibold text-rose-900 dark:text-rose-100">Perhatian:</h4>
                                    <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">{clientError}</p>
                                </div>
                            </div>
                        )}

                        {/* Form Card */}
                        <form onSubmit={handleSubmit} className="animate-pln-fade-up bg-white dark:bg-[#0B3543]/90 border-2 border-[#14A2BA]/40 dark:border-[#14A2BA]/35 border-t-4 border-t-[#125D72] dark:border-t-[#EFE62F] rounded-3xl p-4 sm:p-8 backdrop-blur-md sm:backdrop-blur-xl shadow-xl shadow-[#125D72]/10 dark:shadow-2xl space-y-7" style={{ animationDelay: '260ms' }}>

                            {/* ========================================= */}
                            {/* SECTION 1: INSTANSI & TUJUAN KUNJUNGAN    */}
                            {/* ========================================= */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-bold text-[#125D72] dark:text-[#14A2BA] uppercase tracking-wider flex items-center gap-2 border-b-2 border-[#14A2BA]/30 dark:border-[#125D72] pb-2">
                                    <Briefcase className="w-4 h-4 text-[#14A2BA]" />
                                    <span>1. Asal & Tujuan Kunjungan</span>
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Instansi / Asal */}
                                    <div>
                                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">
                                            Asal / Instansi / Perusahaan <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#14A2BA] dark:text-zinc-400">
                                                <Briefcase className="w-4 h-4" />
                                            </div>
                                            <input
                                                type="text"
                                                required
                                                value={data.institution}
                                                onChange={(e) => setData('institution', e.target.value)}
                                                placeholder="Contoh: PT PLN / Dinas Kominfo"
                                                className="w-full pl-10 pr-4 py-3 min-h-[48px] rounded-xl bg-[#E7F6F9]/55 dark:bg-[#061E27]/85 border-[1.5px] border-[#14A2BA]/40 dark:border-[#125D72] focus:border-[#125D72] dark:focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 text-base sm:text-sm transition-all"
                                            />
                                        </div>
                                        {errors.institution && (
                                            <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.institution}</p>
                                        )}
                                    </div>

                                    {/* Nomor WhatsApp / HP */}
                                    <div>
                                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">
                                            Nomor WhatsApp / HP Penanggung Jawab <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#14A2BA] dark:text-zinc-400">
                                                <Phone className="w-4 h-4" />
                                            </div>
                                            <input
                                                type="tel"
                                                required
                                                value={data.phone_number}
                                                onChange={(e) => setData('phone_number', e.target.value)}
                                                placeholder="Contoh: 081234567890"
                                                className="w-full pl-10 pr-4 py-3 min-h-[48px] rounded-xl bg-[#E7F6F9]/55 dark:bg-[#061E27]/85 border-[1.5px] border-[#14A2BA]/40 dark:border-[#125D72] focus:border-[#125D72] dark:focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 text-base sm:text-sm transition-all"
                                            />
                                        </div>
                                        {errors.phone_number && (
                                            <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.phone_number}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 min-w-0">
                                    {/* Divisi / Pihak Tujuan */}
                                    <div className="sm:col-span-2 min-w-0">
                                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">
                                            {isSubstation ? 'TL Gardu Induk yang Dituju' : 'Divisi / Pejabat yang Dituju'} <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="relative min-w-0">
                                            <select
                                                id="division-select"
                                                required
                                                value={data.division_id}
                                                onChange={(e) => {
                                                    setData('division_id', e.target.value);
                                                    setClientError(null);
                                                }}
                                                className={`w-full max-w-full truncate px-4 py-3 min-h-[48px] rounded-xl bg-[#E7F6F9]/55 dark:bg-[#061E27]/85 border-[1.5px] border-[#14A2BA]/40 dark:border-[#125D72] focus:border-[#125D72] dark:focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-base sm:text-sm transition-all ${data.division_id ? 'text-zinc-900 dark:text-white' : 'text-zinc-400 dark:text-zinc-500'
                                                    }`}
                                            >
                                                <option value="" disabled className="bg-white text-zinc-500 dark:bg-[#061E27] dark:text-zinc-400">
                                                    {isSubstation ? 'Pilih TL Gardu Induk yang Dituju' : 'Pilih Divisi Tujuan'}
                                                </option>
                                                {divisions.map((div) => (
                                                    <option key={div.id} value={div.id} className="bg-white text-zinc-900 dark:bg-[#061E27] dark:text-white">
                                                        {isSubstation && div.pic_name && !div.division_name.toLowerCase().includes('lainnya')
                                                            ? `${div.division_name} — TL: ${div.pic_name}`
                                                            : `${div.division_name}${div.room_location ? ` (${div.room_location})` : ''}`}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        {errors.division_id && (
                                            <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.division_id}</p>
                                        )}
                                    </div>

                                    {/* Jumlah Tamu (Stepper / Counter) */}
                                    <div>
                                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">
                                            Jumlah Orang <span className="text-rose-500">*</span>
                                        </label>
                                        <div className="flex items-center rounded-xl bg-[#E7F6F9]/55 dark:bg-[#061E27]/85 border-[1.5px] border-[#14A2BA]/40 dark:border-[#125D72] p-1">
                                            <button
                                                type="button"
                                                onClick={() => handleVisitorCountChange(data.visitor_count - 1)}
                                                disabled={data.visitor_count <= 1}
                                                className="w-10 h-10 rounded-lg bg-white hover:bg-[#E7F6F9] dark:bg-[#0B3543] dark:hover:bg-[#125D72] border border-[#14A2BA]/35 dark:border-[#125D72] disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center font-bold text-lg text-[#125D72] dark:text-white"
                                            >
                                                -
                                            </button>
                                            <input
                                                type="number"
                                                min="1"
                                                max="50"
                                                required
                                                value={data.visitor_count}
                                                onChange={(e) => handleVisitorCountChange(parseInt(e.target.value) || 1)}
                                                className="w-full text-center py-2 bg-transparent border-0 text-zinc-900 dark:text-white font-bold text-base focus:ring-0"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleVisitorCountChange(data.visitor_count + 1)}
                                                disabled={data.visitor_count >= 50}
                                                className="w-10 h-10 rounded-lg bg-white hover:bg-[#E7F6F9] dark:bg-[#0B3543] dark:hover:bg-[#125D72] border border-[#14A2BA]/35 dark:border-[#125D72] disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center font-bold text-lg text-[#125D72] dark:text-white"
                                            >
                                                +
                                            </button>
                                        </div>
                                        {errors.visitor_count && (
                                            <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.visitor_count}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Field Khusus: Jika Memilih 'Lainnya / Menemui Seseorang (Isi Sendiri)' */}
                                {isCustomPerson && (
                                    <div className="p-4 rounded-2xl bg-gradient-to-r from-[#EFE62F]/25 via-[#EFE62F]/10 to-white dark:from-[#EFE62F]/15 dark:via-[#EFE62F]/5 dark:to-transparent border border-[#EFE62F] dark:border-[#EFE62F]/40 space-y-2 animate-in fade-in slide-in-from-top-2">
                                        <div className="flex items-center justify-between">
                                            <label className="block text-xs font-bold text-[#125D72] dark:text-[#EFE62F]">
                                                Nama Orang / Pegawai yang Ingin Ditemui <span className="text-rose-500">*</span>
                                            </label>
                                            <span className="text-[10px] text-[#125D72]/80 dark:text-[#EFE62F]/80 font-semibold">
                                                Wajib Diisi (Isi Sendiri)
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#125D72] dark:text-[#EFE62F]/80">
                                                <User className="w-4 h-4" />
                                            </div>
                                            <input
                                                id="destination-person-input"
                                                type="text"
                                                required
                                                value={data.destination_person}
                                                onChange={(e) => setData('destination_person', e.target.value)}
                                                placeholder="Contoh: Bpk. Yeremia Lamania"
                                                className="w-full pl-10 pr-4 py-3 min-h-[48px] rounded-xl bg-white dark:bg-[#061E27]/90 border border-[#D9D9D9] dark:border-[#EFE62F]/40 focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 text-base sm:text-sm transition-all"
                                            />
                                        </div>
                                        <p className="text-[11px] text-zinc-700 dark:text-[#EFE62F]/85">
                                            Kunjungan Anda akan dicatat khusus untuk menemui nama/pihak yang Anda tulis di atas.
                                        </p>
                                        {errors.destination_person && (
                                            <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.destination_person}</p>
                                        )}
                                    </div>
                                )}

                                {/* Pemilihan Zona yang Akan Dikunjungi */}
                                <div id="visit-zone-section" className="space-y-2.5 pt-1">
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                                        Zona yang Akan Dikunjungi <span className="text-rose-500">*</span>
                                    </label>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {VISIT_ZONE_LIST.map((zone) => {
                                            const isSelected = data.visit_zone === zone.key;
                                            return (
                                                <button
                                                    key={zone.key}
                                                    type="button"
                                                    onMouseMove={handleSpotlightMove}
                                                    onClick={() => {
                                                        setData('visit_zone', zone.key);
                                                        setClientError(null);
                                                    }}
                                                    style={{ '--spotlight-color': zone.spotlightRgba } as React.CSSProperties}
                                                    className={`group p-3.5 rounded-2xl border text-left pln-spotlight pln-card-hover active:scale-[0.98] cursor-pointer flex flex-col justify-between gap-2 ${isSelected ? zone.selectorActiveClass : zone.selectorInactiveClass
                                                        }`}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex items-center gap-2.5">
                                                            <span className={`w-3.5 h-3.5 rounded-full flex-shrink-0 transition-transform duration-300 group-hover:scale-125 ${zone.dotClass}`} />
                                                            <div>
                                                                <span className="text-xs font-bold text-zinc-900 dark:text-white block leading-tight">
                                                                    {zone.label}
                                                                </span>
                                                                <span className={`text-[10px] font-semibold ${zone.accentTextClass}`}>
                                                                    {zone.vitalStatus} • {zone.riskLabel}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        {isSelected ? (
                                                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${zone.pillClass}`}>
                                                                <CheckCircle2 className="w-3 h-3" />
                                                                Dipilih
                                                            </span>
                                                        ) : (
                                                            <span className="w-4 h-4 rounded-full border border-[#D9D9D9] dark:border-zinc-600/80 group-hover:border-[#14A2BA] dark:group-hover:border-white/60 transition-colors flex-shrink-0 mt-0.5" />
                                                        )}
                                                    </div>

                                                    <p className="text-[11px] text-zinc-600 dark:text-zinc-300/85 leading-snug">
                                                        {zone.accessNote}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {errors.visit_zone && (
                                        <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.visit_zone}</p>
                                    )}
                                </div>

                                {/* Keperluan Kunjungan */}
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">
                                        Keperluan / Agenda Kunjungan <span className="text-rose-500">*</span>
                                    </label>
                                    <textarea
                                        rows={2}
                                        required
                                        value={data.purpose}
                                        onChange={(e) => setData('purpose', e.target.value)}
                                        placeholder="Sebutkan maksud dan keperluan kunjungan Anda secara jelas"
                                        className="w-full px-4 py-3 rounded-xl bg-[#E7F6F9]/55 dark:bg-[#061E27]/85 border-[1.5px] border-[#14A2BA]/40 dark:border-[#125D72] focus:border-[#125D72] dark:focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 text-base sm:text-sm transition-all resize-none"
                                    />
                                    {errors.purpose && (
                                        <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.purpose}</p>
                                    )}
                                </div>
                            </div>

                            {/* ========================================================================= */}
                            {/* SECTION 2: DAFTAR NAMA & TANDA TANGAN TIAP ORANG (INDIVIDU & ROMBONGAN)  */}
                            {/* ========================================================================= */}
                            <div className="space-y-6 pt-4 border-t-2 border-[#14A2BA]/25 dark:border-[#125D72]">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-[#14A2BA]/30 dark:border-[#125D72] pb-3">
                                    <div>
                                        <h3 className="text-xs font-bold text-[#125D72] dark:text-[#14A2BA] uppercase tracking-wider flex items-center gap-2">
                                            <Users className="w-4 h-4 text-[#14A2BA]" />
                                            <span>2. Identitas & Tanda Tangan ({data.visitor_count} Orang)</span>
                                        </h3>
                                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                                            Tiap orang wajib menuliskan nama lengkap dan membubuhkan tanda tangan masing-masing di bawah namanya.
                                        </p>
                                    </div>

                                    {/* Add Member Button */}
                                    <button
                                        type="button"
                                        onClick={handleAddMember}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E7F6F9] hover:bg-[#14A2BA]/20 dark:bg-[#14A2BA]/20 border border-[#14A2BA]/40 dark:hover:bg-[#14A2BA]/30 text-xs font-semibold text-[#125D72] dark:text-[#E7F6F9] transition-all self-start sm:self-auto"
                                    >
                                        <UserPlus className="w-3.5 h-3.5 text-[#14A2BA]" />
                                        <span>+ Tambah Orang</span>
                                    </button>
                                </div>

                                {/* List of Members with Designated Signature Pads & Selfies */}
                                <div className="space-y-6">
                                    {data.members.map((member, index) => {
                                        const isLeader = index === 0;
                                        const memberTitle = isLeader
                                            ? 'Tamu #1 — Ketua Rombongan / PIC'
                                            : `Tamu #${index + 1} — Anggota Rombongan`;

                                        return (
                                            <div
                                                key={index}
                                                id={`member-signature-section-${index}`}
                                                className="rounded-2xl p-4 sm:p-5 bg-[#E7F6F9]/60 dark:bg-[#072530]/80 border-[1.5px] border-[#14A2BA]/40 dark:border-[#125D72] shadow-sm space-y-4 relative"
                                            >
                                                {/* Member Card Header */}
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${isLeader
                                                            ? 'bg-[#EFE62F] text-[#125D72] dark:bg-[#14A2BA] dark:text-white'
                                                            : 'bg-white dark:bg-[#0B3543] border border-[#D9D9D9] dark:border-[#125D72] text-[#125D72] dark:text-zinc-200'
                                                            }`}>
                                                            {index + 1}
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs sm:text-sm font-bold text-[#125D72] dark:text-white">
                                                                {memberTitle}
                                                            </h4>
                                                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                                                {isLeader ? 'Penanggung jawab utama rombongan' : 'Anggota rombongan'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Delete button (only for members > 0) */}
                                                    {!isLeader && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveMember(index)}
                                                            className="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:text-rose-500 dark:hover:text-rose-300 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                                                            title="Hapus tamu ini dari rombongan"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                            <span className="hidden sm:inline">Hapus</span>
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Input Nama Tamu */}
                                                <div>
                                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">
                                                        Nama Lengkap Tamu #{index + 1} <span className="text-rose-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#14A2BA] dark:text-zinc-400">
                                                            <User className="w-4 h-4" />
                                                        </div>
                                                        <input
                                                            id={`member-name-input-${index}`}
                                                            type="text"
                                                            required
                                                            value={member.name}
                                                            onChange={(e) => handleMemberNameChange(index, e.target.value)}
                                                            placeholder={`Tulis nama lengkap Tamu #${index + 1}`}
                                                            className="w-full pl-10 pr-4 py-2.5 min-h-[46px] rounded-xl bg-white dark:bg-[#061E27]/85 border-[1.5px] border-[#14A2BA]/40 dark:border-[#125D72] focus:border-[#125D72] dark:focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 text-base sm:text-sm transition-all"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Designated Digital Signature Canvas with Clear Identity Label */}
                                                <div className="pt-2">
                                                    <div className="mb-1 flex items-center justify-between">
                                                        <span className="text-xs font-bold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
                                                            <PenTool className="w-3.5 h-3.5 text-[#14A2BA]" />
                                                            <span>Tanda Tangan Milik:</span>
                                                            <span className="text-[#125D72] dark:text-[#14A2BA] underline underline-offset-2">
                                                                {member.name.trim() || `(Tamu #${index + 1})`}
                                                            </span>
                                                        </span>
                                                        {member.signature_base64 ? (
                                                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                                <CheckCircle2 className="w-3 h-3" />
                                                                Tanda Tangan Sah
                                                            </span>
                                                        ) : (
                                                            <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                                                Goreskan langsung di bawah
                                                            </span>
                                                        )}
                                                    </div>

                                                    <SignaturePad
                                                        hideTopLabel={true}
                                                        value={member.signature_base64}
                                                        onChange={(base64) => handleMemberSignatureChange(index, base64)}
                                                    />
                                                </div>

                                                {/* Per-Member Selfie Capture */}
                                                <div className="pt-2 space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-bold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
                                                            <Camera className="w-3.5 h-3.5 text-[#14A2BA]" />
                                                            <span>Swafoto Milik:</span>
                                                            <span className="text-[#125D72] dark:text-[#14A2BA] underline underline-offset-2">
                                                                {member.name.trim() || `(Tamu #${index + 1})`}
                                                            </span>
                                                        </span>
                                                        {member.selfie_base64 ? (
                                                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                                <CheckCircle2 className="w-3 h-3" />
                                                                Swafoto Sah
                                                            </span>
                                                        ) : (
                                                            <span className="text-[10px] text-rose-500 font-semibold">
                                                                Wajib Diambil *
                                                            </span>
                                                        )}
                                                    </div>

                                                    <SelfieCapture
                                                        id={`member-selfie-section-${index}`}
                                                        title={`Ambil Swafoto ${member.name.trim() || `Tamu #${index + 1}`}`}
                                                        value={member.selfie_base64}
                                                        onChange={(base64) => handleMemberSelfieChange(index, base64)}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* ========================================================================= */}
                            {/* SECTION 3: SECURITY INDUCTION & KETENTUAN ZONASI PENGAMANAN PLN UPT MANADO */}
                            {/* ========================================================================= */}
                            {setting.is_security_induction_active !== false && (
                                <div
                                    id="security-induction-section"
                                    className="pt-6 border-t-2 border-[#14A2BA]/25 dark:border-[#125D72] space-y-4"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#14A2BA]/30 dark:border-[#125D72] pb-3">
                                        <div>
                                            <h3 className="text-xs font-bold text-[#125D72] dark:text-[#EFE62F] uppercase tracking-wider flex items-center gap-2">
                                                <ShieldCheck className="w-4 h-4 text-[#14A2BA] dark:text-[#EFE62F]" />
                                                <span>3. {setting.security_induction_title || 'Security Induction PT PLN (Persero) UPT Manado'}</span>
                                            </h3>
                                            <p className="text-[11px] text-zinc-500 dark:text-[#E7F6F9]/70 mt-0.5">
                                                Sistem Manajemen Pengamanan (SMP) • Penerapan Zonasi Keselamatan & Keamanan Kerja
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsInductionModalOpen(true)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E7F6F9] hover:bg-[#14A2BA]/15 dark:bg-[#072530] dark:hover:bg-[#125D72]/70 border border-[#14A2BA]/40 text-xs font-semibold text-[#125D72] dark:text-[#E7F6F9] dark:hover:text-white transition-all self-start sm:self-auto cursor-pointer"
                                        >
                                            <Eye className="w-3.5 h-3.5 text-[#14A2BA]" />
                                            <span>Baca Rincian Dokumen</span>
                                        </button>
                                    </div>

                                    {/* 4 Zonasi Cards (Interactive Quick Access) */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {/* Zona Merah */}
                                        <button
                                            type="button"
                                            onMouseMove={handleSpotlightMove}
                                            onClick={() => handleOpenZoneModal('merah')}
                                            style={{ '--spotlight-color': 'rgba(244, 63, 94, 0.18)' } as React.CSSProperties}
                                            className="p-3.5 rounded-2xl bg-gradient-to-br from-rose-50 via-white to-rose-50/40 dark:from-red-950/60 dark:via-red-950/40 dark:to-slate-950/70 border border-rose-200 dark:border-red-700/60 hover:border-rose-400 dark:hover:border-red-500 pln-spotlight pln-card-hover active:scale-[0.99] text-left group shadow-sm dark:shadow-md cursor-pointer flex flex-col justify-between"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="w-3.5 h-3.5 rounded-full bg-red-500 mt-1 flex-shrink-0 shadow-[0_0_10px_rgba(239,68,68,0.6)] group-hover:scale-110 transition-transform" />
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between gap-1">
                                                        <span className="text-xs font-bold text-rose-700 dark:text-red-300 group-hover:text-rose-800 dark:group-hover:text-red-200">
                                                            1. Zona Tertutup (Merah)
                                                        </span>
                                                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/40">
                                                            Sangat Vital
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-zinc-600 dark:text-red-200/80 mt-1 leading-relaxed">
                                                        Daerah/lokasi dinilai sangat vital berdasarkan penilaian risiko sangat tinggi dan ekstrem.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-2.5 pt-2 border-t border-rose-200/70 dark:border-red-900/40 flex items-center justify-between text-[10px] font-bold text-rose-600 dark:text-red-400 group-hover:text-rose-700 dark:group-hover:text-red-300">
                                                <span>Izin Pejabat Terkait / Penanggung Jawab Area</span>
                                                <span className="group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                                                    Buka Aturan &rarr;
                                                </span>
                                            </div>
                                        </button>

                                        {/* Zona Kuning */}
                                        <button
                                            type="button"
                                            onMouseMove={handleSpotlightMove}
                                            onClick={() => handleOpenZoneModal('kuning')}
                                            style={{ '--spotlight-color': 'rgba(239, 230, 47, 0.25)' } as React.CSSProperties}
                                            className="p-3.5 rounded-2xl bg-gradient-to-br from-[#EFE62F]/20 via-white to-amber-50/40 dark:from-amber-950/60 dark:via-amber-950/40 dark:to-slate-950/70 border border-amber-300 dark:border-amber-700/60 hover:border-amber-500 pln-spotlight pln-card-hover active:scale-[0.99] text-left group shadow-sm dark:shadow-md cursor-pointer flex flex-col justify-between"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="w-3.5 h-3.5 rounded-full bg-amber-400 mt-1 flex-shrink-0 shadow-[0_0_10px_rgba(251,191,36,0.7)] group-hover:scale-110 transition-transform" />
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between gap-1">
                                                        <span className="text-xs font-bold text-amber-800 dark:text-amber-300 group-hover:text-amber-900 dark:group-hover:text-amber-200">
                                                            2. Zona Terlarang (Kuning)
                                                        </span>
                                                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[#EFE62F] text-[#125D72] border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40">
                                                            Lebih Vital
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-zinc-600 dark:text-amber-200/80 mt-1 leading-relaxed">
                                                        Daerah/lokasi dinilai lebih vital berdasarkan penilaian risiko tinggi.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-2.5 pt-2 border-t border-amber-200/70 dark:border-amber-900/40 flex items-center justify-between text-[10px] font-bold text-amber-700 dark:text-amber-400 group-hover:text-amber-800 dark:group-hover:text-amber-300">
                                                <span>Izin Penanggung Jawab Area</span>
                                                <span className="group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                                                    Buka Aturan &rarr;
                                                </span>
                                            </div>
                                        </button>

                                        {/* Zona Biru */}
                                        <button
                                            type="button"
                                            onMouseMove={handleSpotlightMove}
                                            onClick={() => handleOpenZoneModal('biru')}
                                            style={{ '--spotlight-color': 'rgba(20, 162, 186, 0.18)' } as React.CSSProperties}
                                            className="p-3.5 rounded-2xl bg-gradient-to-br from-[#E7F6F9] via-white to-[#E7F6F9]/50 dark:from-sky-950/60 dark:via-sky-950/40 dark:to-slate-950/70 border border-[#14A2BA]/35 dark:border-sky-700/60 hover:border-[#14A2BA] dark:hover:border-sky-400 pln-spotlight pln-card-hover active:scale-[0.99] text-left group shadow-sm dark:shadow-md cursor-pointer flex flex-col justify-between"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="w-3.5 h-3.5 rounded-full bg-[#14A2BA] dark:bg-sky-400 mt-1 flex-shrink-0 shadow-[0_0_10px_rgba(20,162,186,0.7)] group-hover:scale-110 transition-transform" />
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between gap-1">
                                                        <span className="text-xs font-bold text-[#125D72] dark:text-sky-300 group-hover:text-[#14A2BA] dark:group-hover:text-sky-200">
                                                            3. Zona Terbatas (Biru)
                                                        </span>
                                                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[#E7F6F9] text-[#125D72] border border-[#14A2BA]/40 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/40">
                                                            Tidak Terlalu Vital
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-zinc-600 dark:text-sky-200/80 mt-1 leading-relaxed">
                                                        Daerah/lokasi dinilai tidak terlalu vital berdasarkan penilaian risiko moderat.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-2.5 pt-2 border-t border-[#14A2BA]/20 dark:border-sky-900/40 flex items-center justify-between text-[10px] font-bold text-[#125D72] dark:text-sky-400 group-hover:text-[#14A2BA] dark:group-hover:text-sky-300">
                                                <span>Akses Khusus / Izin Satuan Pengamanan</span>
                                                <span className="group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                                                    Buka Aturan &rarr;
                                                </span>
                                            </div>
                                        </button>

                                        {/* Zona Hijau */}
                                        <button
                                            type="button"
                                            onMouseMove={handleSpotlightMove}
                                            onClick={() => handleOpenZoneModal('hijau')}
                                            style={{ '--spotlight-color': 'rgba(52, 211, 153, 0.18)' } as React.CSSProperties}
                                            className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40 dark:from-emerald-950/60 dark:via-emerald-950/40 dark:to-slate-950/70 border border-emerald-200 dark:border-emerald-700/60 hover:border-emerald-400 pln-spotlight pln-card-hover active:scale-[0.99] text-left group shadow-sm dark:shadow-md cursor-pointer flex flex-col justify-between"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 dark:bg-emerald-400 mt-1 flex-shrink-0 shadow-[0_0_10px_rgba(52,211,153,0.7)] group-hover:scale-110 transition-transform" />
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between gap-1">
                                                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 group-hover:text-emerald-800 dark:group-hover:text-emerald-200">
                                                            4. Zona Bebas Terbatas (Hijau)
                                                        </span>
                                                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40">
                                                            Tidak Vital
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-zinc-600 dark:text-emerald-200/80 mt-1 leading-relaxed">
                                                        Merupakan daerah/lokasi tertentu yang dinilai tidak vital berdasarkan penilaian risiko rendah.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-2.5 pt-2 border-t border-emerald-200/70 dark:border-emerald-900/40 flex items-center justify-between text-[10px] font-bold text-emerald-700 dark:text-emerald-400 group-hover:text-emerald-800 dark:group-hover:text-emerald-300">
                                                <span>Akses Khusus / Izin Satuan Pengamanan</span>
                                                <span className="group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                                                    Buka Aturan &rarr;
                                                </span>
                                            </div>
                                        </button>
                                    </div>

                                    {/* Persetujuan Checkbox */}
                                    <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#E7F6F9] dark:bg-[#072530]/80 border border-[#14A2BA]/35 dark:border-[#125D72] cursor-pointer hover:bg-[#E7F6F9]/80 dark:hover:bg-[#125D72]/40 transition-all">
                                        <input
                                            type="checkbox"
                                            checked={inductionAgreed}
                                            onChange={(e) => {
                                                setInductionAgreed(e.target.checked);
                                                if (e.target.checked) setClientError(null);
                                            }}
                                            className="w-5 h-5 rounded-md border-[#125D72] bg-white dark:bg-[#061E27] text-[#14A2BA] focus:ring-[#14A2BA] focus:ring-offset-0 mt-0.5 cursor-pointer flex-shrink-0"
                                        />
                                        <span className="text-xs text-zinc-700 dark:text-[#E7F6F9] leading-snug">
                                            <span className="font-bold text-[#125D72] dark:text-[#EFE62F]">Pernyataan Kepatuhan Tamu:</span> Saya telah membaca, memahami, dan bersedia mematuhi seluruh peraturan Security Induction PT PLN (Persero) UPT Manado serta aturan zonasi keamanan selama berada di lingkungan kantor/instalasi.
                                        </span>
                                    </label>
                                </div>
                            )}

                            {/* Submit Button */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="group w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#125D72] via-[#14A2BA] to-[#125D72] hover:from-[#14A2BA] hover:to-[#125D72] text-white font-bold text-base shadow-xl shadow-[#14A2BA]/25 ring-2 ring-[#EFE62F]/55 pln-btn-sheen pln-card-hover active:scale-[0.99] disabled:opacity-50"
                                >
                                    <Send className="w-5 h-5 text-[#EFE62F] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    <span>
                                        {processing
                                            ? 'Menyimpan & Menerbitkan E-Badge...'
                                            : `Kirim & Terbitkan E-Badge (${data.visitor_count} Tamu)`}
                                    </span>
                                </button>
                                <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                                    Setiap nama dan goresan tanda tangan akan tertera pada E-Badge dan laporan resmi buku tamu.
                                </p>
                            </div>

                        </form>
                    </div>
                </main>
            </div>

            {/* Security Induction Interactive Modal Component */}
            <SecurityInductionModal
                isOpen={isInductionModalOpen}
                onClose={() => setIsInductionModalOpen(false)}
                onAgree={() => {
                    setInductionAgreed(true);
                    setClientError(null);
                }}
                initialZone={selectedZoneForModal}
                settingTitle={setting.security_induction_title}
                rawContent={setting.security_induction_content}
            />

            <FindBadgeModal
                isOpen={isFindBadgeOpen}
                onClose={() => setIsFindBadgeOpen(false)}
                location={location}
            />
        </>
    );
}
