import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useState } from 'react';
import { 
    Building2, 
    LayoutDashboard, 
    Layers, 
    Settings, 
    Monitor, 
    CheckCircle2, 
    AlertCircle, 
    Info,
    QrCode,
    MapPin
} from 'lucide-react';
import { PageProps } from '@/types';
import { ThemeToggleButton } from '@/lib/theme';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { url, props } = usePage<PageProps>();
    const { auth, flash } = props;
    const user = auth.user;
    const isSuperAdmin = user?.role === 'super_admin';
    const activeLocation = user?.office_location;
    const isHeadOffice = activeLocation ? activeLocation.is_head_office : true;
    const guestRegisterUrl = !isHeadOffice && activeLocation
        ? route('guest.gi.welcome', activeLocation.slug)
        : route('guest.welcome');
    const homeBrandHref = isSuperAdmin ? route('admin.locations.index') : route('dashboard');
    const brandLocationLabel = isSuperAdmin
        ? 'Admin Master • Pengawasan UPT & ULTG'
        : !isHeadOffice && activeLocation
            ? (activeLocation.ultg && activeLocation.ultg !== activeLocation.name
                ? `${activeLocation.name} • ${activeLocation.ultg}`
                : activeLocation.name)
            : `${activeLocation?.name || 'UPT Manado'} • SINTESA`;
    const pageKey = url.split('?')[0];

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    return (
        <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#E7F6F9] dark:bg-[#072530] font-sans text-zinc-900 dark:text-[#E7F6F9] print:bg-white print:text-zinc-900 transition-colors duration-300">
            <nav className="print:hidden border-b-2 border-[#14A2BA]/35 dark:border-[#125D72]/70 bg-white/95 dark:bg-[#0B3543]/95 sticky top-0 z-40 backdrop-blur-md shadow-sm">
                <div className="h-1 w-full pln-ribbon-flow" />
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between items-center">
                        <div className="flex items-center gap-8">
                            <div className="flex shrink-0 items-center">
                                <Link href={homeBrandHref} className="flex items-center gap-3">
                                    <div className="flex items-center gap-2">
                                        <img
                                            src="/images/Logo_PLN.png"
                                            alt="Logo PLN"
                                            className="h-8 w-auto object-contain"
                                        />
                                        <div className="h-6 w-px bg-[#D9D9D9] dark:bg-[#14A2BA]/40" />
                                        <img
                                            src={activeLocation?.logo_url || '/images/Logo_UPT_Manado.png'}
                                            alt={`Logo ${activeLocation?.name || 'UPT Manado'}`}
                                            className="h-7 w-auto object-contain"
                                        />
                                    </div>
                                    <div className="hidden md:block">
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-extrabold text-sm tracking-tight text-zinc-900 dark:text-white leading-tight">
                                                {!isSuperAdmin && !isHeadOffice ? 'PT PLN (Persero) UPT Manado' : 'PT PLN (Persero)'}
                                            </span>
                                            <span className="px-1.5 py-0.5 rounded bg-[#EFE62F] text-[#125D72] text-[9px] font-black tracking-wider uppercase leading-none">
                                                SINTESA
                                            </span>
                                        </div>
                                        <span className="text-[10px] text-[#125D72] dark:text-[#14A2BA] font-bold block mt-0.5">
                                            {brandLocationLabel}
                                        </span>
                                    </div>
                                </Link>
                            </div>

                            <div className="hidden space-x-2 sm:flex">
                                {isSuperAdmin ? (
                                    <NavLink
                                        href={route('admin.locations.index')}
                                        active={route().current('admin.locations.*')}
                                        className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg"
                                    >
                                        <MapPin className="w-4 h-4 text-amber-500" />
                                        <span>Master Kantor & ULTG</span>
                                    </NavLink>
                                ) : (
                                    <>
                                        <NavLink
                                            href={route('dashboard')}
                                            active={route().current('dashboard')}
                                            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg"
                                        >
                                            <LayoutDashboard className="w-4 h-4 text-brand-500" />
                                            <span>Dasbor Pantauan</span>
                                        </NavLink>

                                        <NavLink
                                            href={route('admin.divisions.index')}
                                            active={route().current('admin.divisions.*')}
                                            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg"
                                        >
                                            <Layers className="w-4 h-4 text-emerald-500" />
                                            <span>{!isHeadOffice ? 'Master TL Gardu Induk' : 'Master Divisi'}</span>
                                        </NavLink>

                                        <NavLink
                                            href={route('admin.qr-poster')}
                                            active={route().current('admin.qr-poster')}
                                            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg"
                                        >
                                            <QrCode className="w-4 h-4 text-sky-500" />
                                            <span>Poster QR Code</span>
                                        </NavLink>

                                        {user.role === 'admin' && (
                                            <NavLink
                                                href={route('admin.settings.index')}
                                                active={route().current('admin.settings.*')}
                                                className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg"
                                            >
                                                <Settings className="w-4 h-4 text-purple-500" />
                                                <span>Info Kantor & Akun</span>
                                            </NavLink>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Right side controls */}
                        <div className="hidden sm:flex sm:items-center sm:gap-2.5">
                            <ThemeToggleButton compact />
                            {!isSuperAdmin && (
                                <Link
                                    href={guestRegisterUrl}
                                    target="_blank"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E7F6F9] hover:bg-[#14A2BA]/15 dark:bg-[#072530] dark:hover:bg-[#125D72] text-[#125D72] dark:text-[#E7F6F9] border border-[#D9D9D9] dark:border-[#125D72] transition-all"
                                    title="Buka Tampilan Registrasi Tamu di Tab Baru"
                                >
                                    <Monitor className="w-3.5 h-3.5 text-[#14A2BA]" />
                                    <span>Layar Registrasi Tamu</span>
                                </Link>
                            )}

                            <div className="relative">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                                        >
                                            <div className="w-6 h-6 rounded-full bg-brand-600/10 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-xs">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div className="text-left">
                                                <span className="font-semibold block leading-tight">{user.name}</span>
                                                <span className="text-[10px] text-zinc-400 uppercase font-mono">{user.role}</span>
                                            </div>
                                            <svg
                                                className="h-3.5 w-3.5 text-zinc-400"
                                                viewBox="0 0 20 20"
                                                fill="currentColor"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                        </button>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <Dropdown.Link href={route('profile.edit')}>
                                            Profil Saya
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                        >
                                            Keluar (Logout)
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        {/* Hamburger & quick theme toggle for mobile */}
                        <div className="-me-2 flex items-center gap-1.5 sm:hidden">
                            <ThemeToggleButton compact />
                            <button
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                className="inline-flex items-center justify-center rounded-md p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 focus:outline-none"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile navigation */}
                <div
                    className={
                        (showingNavigationDropdown ? 'block' : 'hidden') +
                        ' sm:hidden border-t border-zinc-200 dark:border-zinc-800'
                    }
                >
                    <div className="space-y-1 pb-3 pt-2 px-4">
                        {isSuperAdmin ? (
                            <ResponsiveNavLink
                                href={route('admin.locations.index')}
                                active={route().current('admin.locations.*')}
                            >
                                Master Kantor & ULTG
                            </ResponsiveNavLink>
                        ) : (
                            <>
                                <ResponsiveNavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                >
                                    Dasbor Pantauan
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('admin.divisions.index')}
                                    active={route().current('admin.divisions.*')}
                                >
                                    {!isHeadOffice ? 'Master TL Gardu Induk' : 'Master Divisi'}
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    href={route('admin.qr-poster')}
                                    active={route().current('admin.qr-poster')}
                                >
                                    Poster QR Code
                                </ResponsiveNavLink>
                                {user.role === 'admin' && (
                                    <ResponsiveNavLink
                                        href={route('admin.settings.index')}
                                        active={route().current('admin.settings.*')}
                                    >
                                        Info Kantor & Akun
                                    </ResponsiveNavLink>
                                )}
                                <ResponsiveNavLink href={guestRegisterUrl}>
                                    Layar Registrasi Tamu
                                </ResponsiveNavLink>
                            </>
                        )}
                        <ResponsiveNavLink href={route('profile.edit')}>
                            Profil Akun
                        </ResponsiveNavLink>
                        <ResponsiveNavLink
                            method="post"
                            href={route('logout')}
                            as="button"
                        >
                            Keluar (Logout)
                        </ResponsiveNavLink>
                    </div>
                </div>
            </nav>

            {/* Flash Messages Alert */}
            {flash?.success && (
                <div className="print:hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm font-medium flex items-center gap-2.5 shadow-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                </div>
            )}
            {flash?.error && (
                <div className="print:hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
                    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs sm:text-sm font-medium flex items-center gap-2.5 shadow-sm">
                        <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                        <span>{flash.error}</span>
                    </div>
                </div>
            )}
            {flash?.info && (
                <div className="print:hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
                    <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 text-xs sm:text-sm font-medium flex items-center gap-2.5 shadow-sm">
                        <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                        <span>{flash.info}</span>
                    </div>
                </div>
            )}

            {header && (
                <header className="print:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-sm">
                    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main>
                <div key={pageKey} className="animate-in fade-in duration-300">
                    {children}
                </div>
            </main>
        </div>
    );
}
