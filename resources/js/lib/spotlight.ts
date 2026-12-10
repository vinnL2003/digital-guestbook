import type React from 'react';

/**
 * Perbarui koordinat kursor (--mx, --my) secara langsung pada CSS custom properties
 * elemen target tanpa memicu re-render React.
 */
export function handleSpotlightMove(e: React.MouseEvent<HTMLElement>): void {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
}
