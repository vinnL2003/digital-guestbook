import React from 'react';

interface PlnBrandHeaderProps {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    showTitle?: boolean;
    title?: string;
    subtitle?: string;
    unitLogoUrl?: string | null;
    variant?: 'auto' | 'dark' | 'light';
    className?: string;
    direction?: 'row' | 'col';
}

export default function PlnBrandHeader({
    size = 'md',
    showTitle = true,
    title,
    subtitle = 'Unit Pelaksana Transmisi Manado',
    unitLogoUrl,
    variant = 'auto',
    className = '',
    direction = 'row',
}: PlnBrandHeaderProps) {
    const isLight = variant === 'light';
    const isAuto = variant === 'auto';
    const resolvedUnitLogo = unitLogoUrl || '/images/Logo_UPT_Manado.png';
    const resolvedTitle = title ?? (subtitle === 'Unit Pelaksana Transmisi Manado'
        ? 'PT PLN (Persero)'
        : 'PT PLN (Persero) UPT Manado');

    const logoSizes = {
        sm: { pln: 'h-7', upt: 'h-6' },
        md: { pln: 'h-9', upt: 'h-8' },
        lg: { pln: 'h-12', upt: 'h-11' },
        xl: { pln: 'h-16', upt: 'h-14' },
    };

    const textSizes = {
        sm: { title: 'text-xs', sub: 'text-[10px]' },
        md: { title: 'text-sm sm:text-base', sub: 'text-xs' },
        lg: { title: 'text-base sm:text-lg', sub: 'text-xs sm:text-sm' },
        xl: { title: 'text-xl sm:text-2xl', sub: 'text-sm sm:text-base' },
    };

    return (
        <div className={`flex min-w-0 ${direction === 'col' ? 'flex-col items-center text-center' : 'items-center'} gap-2 sm:gap-3 ${className}`}>
            {/* Logos side-by-side */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <img
                    src="/images/Logo_PLN.png"
                    alt="Logo PT PLN (Persero)"
                    className={`${logoSizes[size].pln} w-auto object-contain transition-transform duration-200 hover:scale-105`}
                />
                <div
                    className={`h-6 sm:h-7 w-[1.5px] ${
                        isAuto
                            ? 'bg-[#D9D9D9] dark:bg-[#14A2BA]/40'
                            : isLight
                                ? 'bg-[#D9D9D9]'
                                : 'bg-[#14A2BA]/40'
                    }`}
                />
                <img
                    src={resolvedUnitLogo}
                    alt={`Logo ${subtitle}`}
                    className={`${logoSizes[size].upt} w-auto object-contain transition-transform duration-200 hover:scale-105`}
                />
            </div>

            {/* Optional Typography */}
            {showTitle && (
                <div className={`min-w-0 ${direction === 'col' ? 'mt-1' : ''}`}>
                    <div className={`flex items-center gap-1.5 min-w-0 ${direction === 'col' ? 'justify-center' : ''}`}>
                        <h2
                            className={`font-black tracking-tight leading-tight truncate ${
                                textSizes[size].title
                            } ${
                                isAuto
                                    ? 'text-[#125D72] dark:text-white'
                                    : isLight
                                        ? 'text-zinc-900'
                                        : 'text-white'
                            }`}
                        >
                            {resolvedTitle}
                        </h2>
                        <span
                            title="SINTESA — Sistem Informasi Tamu Elektronik & Security Access"
                            className="px-1.5 py-0.5 rounded bg-[#EFE62F] text-[#125D72] border border-[#125D72]/20 text-[9px] sm:text-[10px] font-black tracking-wider uppercase leading-none shrink-0 shadow-xs"
                        >
                            SINTESA
                        </span>
                    </div>
                    <p
                        className={`font-semibold tracking-wide truncate ${
                            textSizes[size].sub
                        } ${
                            isAuto
                                ? 'text-[#14A2BA] dark:text-[#E7F6F9]/85'
                                : isLight
                                    ? 'text-[#125D72]'
                                    : 'text-[#E7F6F9]/85 font-medium'
                        }`}
                    >
                        {subtitle}
                    </p>
                </div>
            )}
        </div>
    );
}
