import PlnBrandHeader from '@/Components/PlnBrandHeader';
import PageReveal from '@/Components/PageReveal';
import { ThemeToggleButton } from '@/lib/theme';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

interface GuestProps extends PropsWithChildren {
    homeHref?: string;
    subtitle?: string;
    unitLogoUrl?: string | null;
}

export default function Guest({ children, homeHref = '/', subtitle = 'Unit Pelaksana Transmisi Manado', unitLogoUrl }: GuestProps) {
    return (
        <div className="flex min-h-[100dvh] w-full overflow-x-clip flex-col items-center justify-center bg-white dark:bg-[#082732] py-8 sm:py-10 selection:bg-[#14A2BA] selection:text-white px-4 relative">
            {/* Top Official PLN Palette Ribbon */}
            <div className="fixed top-0 left-0 right-0 h-1.5 pln-ribbon-flow z-30" />

            {/* Theme Toggle Button */}
            <div className="fixed top-4 right-4 z-30">
                <ThemeToggleButton />
            </div>

            {/* Background Effects (Strictly clipped inside container) */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Dot Pattern Background */}
                <div 
                    className="absolute inset-0 opacity-35 dark:opacity-20"
                    style={{
                        backgroundImage: `radial-gradient(rgba(20, 162, 186, 0.25) 1px, transparent 1px)`,
                        backgroundSize: '24px 24px',
                    }}
                />

                {/* Ambient Lighting Orbs */}
                <div className="absolute top-1/4 -left-20 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#E7F6F9] dark:bg-[#14A2BA]/20 blur-[72px] sm:blur-[120px] transform-gpu" />
                <div className="absolute bottom-1/4 -right-20 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#EFE62F]/25 dark:bg-[#EFE62F]/12 blur-[72px] sm:blur-[120px] transform-gpu" />
            </div>

            <div className="relative z-10 w-full max-w-md">
                <PageReveal delay={60} className="mb-6 text-center">
                    <Link href={homeHref} className="inline-block hover:scale-[1.02] transition-transform">
                        <PlnBrandHeader
                            size="lg"
                            showTitle={true}
                            subtitle={subtitle}
                            unitLogoUrl={unitLogoUrl}
                            variant="auto"
                            direction="col"
                        />
                    </Link>
                </PageReveal>

                <PageReveal variant="scale-in" delay={180} className="w-full bg-white/95 dark:bg-[#0B3543]/90 border border-[#D9D9D9] dark:border-[#14A2BA]/35 p-6 sm:p-8 shadow-2xl shadow-[#125D72]/10 dark:shadow-[#061E27]/80 rounded-3xl backdrop-blur-xl text-[#125D72] dark:text-[#E7F6F9]">
                    {children}
                </PageReveal>

                <PageReveal delay={300}>
                    <p className="mt-6 text-center text-xs text-zinc-500 dark:text-[#E7F6F9]/60">
                        © {new Date().getFullYear()} SINTESA — PT PLN (Persero) UPT Manado • Portal Internal
                    </p>
                </PageReveal>
            </div>
        </div>
    );
}
