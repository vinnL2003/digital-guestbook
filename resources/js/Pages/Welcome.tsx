import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import { OfficeLocation, PageProps, SiteSetting } from '@/types';
import { 
    PenTool, 
    ArrowRight, 
    LogIn, 
    LayoutDashboard,
    Zap,
    ShieldCheck,
    Ticket as TicketIcon,
    MapPin,
    Phone,
    Megaphone
} from 'lucide-react';
import { GlassFold } from '@/components/ui/glass-fold';
import PlnBrandHeader from '@/Components/PlnBrandHeader';
import ActiveBadgeBanner from '@/Components/ActiveBadgeBanner';
import FindBadgeModal from '@/Components/FindBadgeModal';
import PageReveal from '@/Components/PageReveal';
import { getActiveBadge } from '@/lib/activeBadge';
import { ThemeToggleButton, useTheme } from '@/lib/theme';

interface WelcomeProps {
    setting: SiteSetting;
    location?: OfficeLocation;
}

export default function Welcome({ auth, setting, location }: PageProps<WelcomeProps>) {
    const { isDark } = useTheme();
    const isSubstation = Boolean(location && !location.is_head_office);
    const locationTitle = isSubstation && location ? location.name : (location?.name || 'PT PLN (Persero) UPT Manado');
    const headerSubtitle = isSubstation && location
        ? (location.ultg && location.ultg !== location.name ? `${location.name} • ${location.ultg}` : location.name)
        : 'Unit Pelaksana Transmisi Manado';
    const welcomeHeading = location?.welcome_title
        ? location.welcome_title
        : (setting.welcome_title || 'SINTESA — PT PLN (Persero) UPT Manado');
    const welcomeSubheading = location?.welcome_subtitle
        ? location.welcome_subtitle
        : (setting.welcome_subtitle || 'Selamat datang di Kantor PT PLN (Persero) Unit Pelaksana Transmisi Manado. Silakan lakukan pencatatan kehadiran kunjungan Anda dengan menekan tombol di bawah ini.');
    const announcementText = location?.announcement_text
        ? location.announcement_text
        : (!isSubstation ? setting.announcement_text : null);
    const checkInHref = isSubstation && location
        ? route('guest.gi.check-in', location.slug)
        : route('guest.check-in');
    const officeLoginHref = isSubstation && location
        ? route('gi.login', location.slug)
        : route('login');
    const isAuthenticatedForThisLocation = Boolean(
        auth.user &&
        auth.user.role !== 'super_admin' &&
        location &&
        Number(auth.user.office_location_id) === Number(location.id)
    );

    const [currentTime, setCurrentTime] = useState<string>('');
    const [currentDate, setCurrentDate] = useState<string>('');
    const [isFindBadgeOpen, setIsFindBadgeOpen] = useState<boolean>(false);
    const [hasActiveBadge, setHasActiveBadge] = useState<boolean>(false);

    useEffect(() => {
        setHasActiveBadge(!!getActiveBadge(location?.slug ?? null));
    }, [location?.slug]);

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString('id-ID', {
                timeZone: 'Asia/Makassar',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            }) + ' WITA');
            setCurrentDate(now.toLocaleDateString('id-ID', {
                timeZone: 'Asia/Makassar',
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }));
        };
        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <Head title={`SINTESA - ${locationTitle}`} />

            <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#E7F6F9] dark:bg-[#082732] text-[#125D72] dark:text-[#E7F6F9] flex flex-col relative selection:bg-[#14A2BA] selection:text-white">
                {/* Top Official PLN Palette Ribbon */}
                <div className="relative z-20 h-1.5 w-full pln-ribbon-flow" />

                {/* Background Effects (Strictly clipped inside container) */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {/* 21st.dev GlassFold WebGL animated gradient shader */}
                    <div className="absolute inset-0 transition-opacity duration-300 opacity-50 dark:opacity-45">
                        <GlassFold 
                            className="w-full h-full"
                            speed={0.25}
                            scale={1.2}
                            color1="#14A2BA"
                            color2={isDark ? '#125D72' : '#7AD1E4'}
                            color3="#EFE62F"
                        />
                    </div>

                    {/* Modern Dot Grid Background Pattern */}
                    <div 
                        className="absolute inset-0 opacity-50 dark:opacity-20"
                        style={{
                            backgroundImage: `radial-gradient(rgba(18, 93, 114, 0.35) 1px, transparent 1px)`,
                            backgroundSize: '24px 24px',
                        }}
                    />

                    {/* Soft ambient glowing orbs */}
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-[650px] sm:h-[650px] rounded-full bg-[#14A2BA]/20 dark:bg-[#14A2BA]/15 blur-[80px] sm:blur-[160px] transform-gpu" />
                    <div className="absolute bottom-10 right-10 w-60 h-60 sm:w-[450px] sm:h-[450px] rounded-full bg-[#EFE62F]/40 dark:bg-[#EFE62F]/12 blur-[80px] sm:blur-[150px] transform-gpu" />
                    <div className="absolute top-10 left-10 w-56 h-56 sm:w-[400px] sm:h-[400px] rounded-full bg-[#14A2BA]/25 dark:bg-[#125D72]/25 blur-[70px] sm:blur-[130px] transform-gpu" />
                </div>

                {/* Top Navigation Bar */}
                <header className="animate-pln-header-down relative z-10 border-b-2 border-[#14A2BA]/30 dark:border-[#14A2BA]/25 bg-white/95 dark:bg-[#082732]/90 backdrop-blur-md px-3.5 sm:px-8 lg:px-12 py-3 sm:py-3.5 shadow-sm">
                    <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
                        {/* Dual Logo (PLN & Kantor/Unit) */}
                        <PlnBrandHeader
                            size="md"
                            showTitle={true}
                            subtitle={headerSubtitle}
                            unitLogoUrl={location?.logo_url}
                            variant="auto"
                        />

                        {/* Live Clock & Action */}
                        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                            <div className="hidden sm:flex flex-col items-end border-r border-[#D9D9D9] dark:border-[#125D72] pr-4 text-right">
                                <span className="text-sm font-bold tracking-wider text-[#125D72] dark:text-[#E7F6F9] tabular-nums font-mono flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                    {currentTime || '00:00:00 WITA'}
                                </span>
                                <span className="text-[11px] text-zinc-500 dark:text-[#D9D9D9]/80">
                                    {currentDate}
                                </span>
                            </div>

                            <ThemeToggleButton />

                            {isAuthenticatedForThisLocation ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#125D72] hover:bg-[#14A2BA] text-white dark:bg-[#0B3543]/90 dark:hover:bg-[#125D72] dark:text-[#E7F6F9] border border-[#125D72] dark:border-[#14A2BA]/40 transition-all hover:scale-[1.02] active:scale-95 shadow-sm shrink-0 whitespace-nowrap"
                                >
                                    <LayoutDashboard className="w-4 h-4 text-[#EFE62F]" />
                                    <span>Buka Dasbor</span>
                                </Link>
                            ) : (
                                <Link
                                    href={officeLoginHref}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#125D72] hover:text-white bg-white hover:bg-[#125D72] dark:bg-[#0B3543]/80 dark:hover:bg-[#125D72] dark:text-[#E7F6F9] border border-[#D9D9D9] hover:border-[#125D72] dark:border-[#14A2BA]/35 transition-all active:scale-95 shrink-0 whitespace-nowrap"
                                >
                                    <LogIn className="w-4 h-4 text-[#14A2BA]" />
                                    <span>Masuk Petugas</span>
                                </Link>
                            )}
                        </div>
                    </div>
                </header>

                {/* Main Hero Section */}
                <main className="relative z-10 flex-1 flex items-center justify-center p-6 md:p-12">
                    <div className="max-w-2xl w-full text-center space-y-6 sm:space-y-7 my-auto">
                        
                        {/* SINTESA Hero Brand Highlight */}
                        <PageReveal delay={80} className="space-y-3">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFE62F] text-[#125D72] border border-[#125D72]/15 dark:bg-[#14A2BA]/15 dark:border-[#14A2BA]/40 dark:text-[#E7F6F9] text-xs font-extrabold backdrop-blur-sm shadow-sm">
                                <Zap className="w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F] animate-pulse" />
                                <span>
                                    {isSubstation && location
                                        ? `PT PLN (Persero) UPT Manado • ${location.name}`
                                        : 'PT PLN (Persero) • Unit Pelaksana Transmisi Manado'}
                                </span>
                            </div>

                            <div className="space-y-2 pt-1">
                                <h1 className="text-5xl sm:text-7xl font-black tracking-[0.06em] text-[#125D72] dark:text-white leading-none drop-shadow-sm">
                                    SINTESA
                                </h1>
                                <div className="h-1.5 w-28 sm:w-36 mx-auto rounded-full pln-ribbon-flow shadow-sm" />
                                <div className="pt-1">
                                    <span className="inline-flex flex-wrap items-center justify-center px-4 py-1.5 rounded-2xl bg-white/85 dark:bg-[#0B3543]/85 border-2 border-[#14A2BA]/40 dark:border-[#14A2BA]/45 shadow-sm text-xs sm:text-sm font-semibold text-zinc-700 dark:text-[#E7F6F9] backdrop-blur-sm">
                                        <span>
                                            <strong className="font-black text-[#125D72] dark:text-[#EFE62F]">S</strong>istem{' '}
                                            <strong className="font-black text-[#125D72] dark:text-[#EFE62F]">In</strong>formasi{' '}
                                            <strong className="font-black text-[#125D72] dark:text-[#EFE62F]">T</strong>amu{' '}
                                            <strong className="font-black text-[#125D72] dark:text-[#EFE62F]">E</strong>lektronik &amp;{' '}
                                            <strong className="font-black text-[#125D72] dark:text-[#EFE62F]">S</strong>ecurity{' '}
                                            <strong className="font-black text-[#125D72] dark:text-[#EFE62F]">A</strong>ccess
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </PageReveal>

                        {/* Title & Subtitle */}
                        <PageReveal delay={180} className="space-y-3">
                            <h2 className="text-xl sm:text-3xl font-extrabold text-[#125D72] dark:text-[#E7F6F9] tracking-tight leading-snug">
                                {welcomeHeading}
                            </h2>
                            <p className="text-sm sm:text-base text-zinc-600 dark:text-[#E7F6F9]/85 max-w-lg mx-auto leading-relaxed font-normal">
                                {welcomeSubheading}
                            </p>

                            {(location?.address || location?.contact_phone) && (
                                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-zinc-600 dark:text-[#E7F6F9]/75 pt-1">
                                    {location.address && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <MapPin className="w-3.5 h-3.5 text-[#14A2BA] shrink-0" />
                                            <span>{location.address}</span>
                                        </span>
                                    )}
                                    {location.contact_phone && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <Phone className="w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F] shrink-0" />
                                            <span>{location.contact_phone}</span>
                                        </span>
                                    )}
                                </div>
                            )}

                            {announcementText && (
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#EFE62F]/35 border border-[#EFE62F] text-[#125D72] dark:bg-[#EFE62F]/10 dark:border-[#EFE62F]/40 dark:text-[#E7F6F9] text-xs font-semibold max-w-xl mx-auto">
                                    <Megaphone className="w-3.5 h-3.5 text-[#125D72] dark:text-[#EFE62F] shrink-0" />
                                    <span>{announcementText}</span>
                                </div>
                            )}
                        </PageReveal>

                        {/* Active Saved E-Badge Banner */}
                        <PageReveal delay={280}>
                            <ActiveBadgeBanner
                                className="text-left"
                                location={location}
                                onDismiss={() => setHasActiveBadge(false)}
                            />
                        </PageReveal>

                        {/* Prominent PLN Check-In CTA Button */}
                        <PageReveal delay={360} className="pt-2 flex flex-col items-center justify-center gap-3">
                            <Link
                                href={checkInHref}
                                className="group w-full sm:w-auto inline-flex items-center justify-center gap-3.5 px-10 py-5 rounded-2xl bg-gradient-to-r from-[#125D72] via-[#14A2BA] to-[#125D72] hover:from-[#14A2BA] hover:to-[#125D72] text-white font-extrabold text-lg sm:text-xl shadow-xl shadow-[#125D72]/25 dark:shadow-[#14A2BA]/35 ring-4 ring-[#EFE62F]/60 dark:ring-[#14A2BA]/25 pln-btn-sheen pln-card-hover active:scale-[0.98]"
                            >
                                <PenTool className="w-6 h-6 text-[#EFE62F] transition-transform duration-300 group-hover:-rotate-6" />
                                <span>Isi Buku Tamu (Check-In)</span>
                                <ArrowRight className="w-6 h-6 text-[#EFE62F] dark:text-white/90 transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>

                            {!hasActiveBadge && (
                                <button
                                    type="button"
                                    onClick={() => setIsFindBadgeOpen(true)}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#E7F6F9] hover:bg-[#EFE62F]/40 dark:bg-[#0B3543]/85 dark:hover:bg-[#125D72] border border-[#14A2BA]/40 hover:border-[#125D72]/40 dark:hover:border-[#14A2BA]/80 text-[#125D72] dark:text-[#E7F6F9] dark:hover:text-white text-xs sm:text-sm font-bold pln-card-hover active:scale-95"
                                >
                                    <TicketIcon className="w-4 h-4 text-[#14A2BA] dark:text-[#EFE62F]" />
                                    <span>Sudah Registrasi? Buka E-Badge Saya</span>
                                </button>
                            )}
                        </PageReveal>

                        {/* Security & Integrity Note */}
                        <PageReveal delay={460} className="flex items-center justify-center gap-2 text-xs text-zinc-500 dark:text-[#E7F6F9]/70 pt-2">
                            <ShieldCheck className="w-4 h-4 text-[#14A2BA]" />
                            <span>Pencatatan Tamu Resmi & Terverifikasi Tanda Tangan Digital</span>
                        </PageReveal>

                    </div>
                </main>

                {/* Footer */}
                <footer className="relative z-10 border-t border-[#D9D9D9] dark:border-[#125D72]/50 bg-[#E7F6F9]/60 dark:bg-[#061E27]/95 px-6 py-4 text-center text-xs text-zinc-600 dark:text-[#E7F6F9]/70">
                    <p>
                        © {new Date().getFullYear()} SINTESA — PT PLN (Persero) UPT Manado • Sistem Informasi Tamu Elektronik &amp; Security Access
                    </p>
                </footer>
            </div>

            <FindBadgeModal
                isOpen={isFindBadgeOpen}
                onClose={() => setIsFindBadgeOpen(false)}
                location={location}
            />
        </>
    );
}
