import React, { PropsWithChildren } from 'react';

type RevealVariant = 'fade-up' | 'scale-in' | 'header-down';

interface PageRevealProps extends PropsWithChildren {
    delay?: number;
    variant?: RevealVariant;
    className?: string;
}

const VARIANT_CLASSES: Record<RevealVariant, string> = {
    'fade-up': 'animate-pln-fade-up',
    'scale-in': 'animate-pln-scale-in',
    'header-down': 'animate-pln-header-down',
};

export default function PageReveal({
    children,
    delay = 0,
    variant = 'fade-up',
    className = '',
}: PageRevealProps) {
    return (
        <div
            className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
            style={delay > 0 ? { animationDelay: `${delay}ms` } : undefined}
        >
            {children}
        </div>
    );
}
