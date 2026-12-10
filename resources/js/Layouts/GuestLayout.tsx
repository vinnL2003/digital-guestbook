import PlnBrandHeader from '@/Components/PlnBrandHeader';
import PageReveal from '@/Components/PageReveal';
import { Link } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

export default function Guest({ children }: PropsWithChildren) {
    return (
        <div className="flex min-h-[100dvh] w-full overflow-x-clip flex-col items-center justify-center bg-[#061423] py-8 sm:py-10 selection:bg-brand-500 selection:text-white px-4 relative">
            {/* Background Effects (Strictly clipped inside container) */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Dot Pattern Background */}
                <div 
                    className="absolute inset-0 opacity-15"
                    style={{
                        backgroundImage: `radial-gradient(rgba(56, 189, 248, 0.3) 1px, transparent 1px)`,
                        backgroundSize: '24px 24px',
                    }}
                />

                {/* Ambient Lighting Orbs */}
                <div className="absolute top-1/4 -left-20 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-sky-500/15 blur-[72px] sm:blur-[120px] transform-gpu" />
                <div className="absolute bottom-1/4 -right-20 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-amber-500/10 blur-[72px] sm:blur-[120px] transform-gpu" />
            </div>

            <div className="relative z-10 w-full max-w-md">
                <PageReveal delay={60} className="mb-6 text-center">
                    <Link href="/" className="inline-block hover:scale-[1.02] transition-transform">
                        <PlnBrandHeader
                            size="lg"
                            showTitle={true}
                            subtitle="Unit Pelaksana Transmisi Manado"
                            variant="dark"
                            direction="col"
                        />
                    </Link>
                </PageReveal>

                <PageReveal variant="scale-in" delay={180} className="w-full bg-[#07192d]/80 border border-sky-500/30 p-6 sm:p-8 shadow-2xl shadow-sky-950/70 rounded-3xl backdrop-blur-xl text-zinc-100">
                    {children}
                </PageReveal>

                <PageReveal delay={300}>
                    <p className="mt-6 text-center text-xs text-sky-400/60">
                        © {new Date().getFullYear()} PT PLN (Persero) UPT Manado • Portal Internal
                    </p>
                </PageReveal>
            </div>
        </div>
    );
}
