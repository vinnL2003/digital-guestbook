import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Ticket as TicketIcon, X } from 'lucide-react';
import { clearActiveBadge, getActiveBadge, SavedBadge } from '@/lib/activeBadge';
import { getVisitZone } from '@/lib/zones';

interface ActiveBadgeBannerProps {
    className?: string;
}

export default function ActiveBadgeBanner({ className = '' }: ActiveBadgeBannerProps) {
    const [badge, setBadge] = useState<SavedBadge | null>(null);

    useEffect(() => {
        setBadge(getActiveBadge());
    }, []);

    if (!badge) return null;

    const zone = getVisitZone(badge.visit_zone);
    const isCheckedOut = badge.status === 'checked_out';

    const handleDismiss = () => {
        clearActiveBadge();
        setBadge(null);
    };

    return (
        <div
            className={`relative rounded-2xl border p-3.5 sm:p-4 shadow-lg transition-all ${zone.accentBorderClass} ${className}`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${zone.pillClass}`}>
                        <TicketIcon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${zone.pillClass}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${zone.dotClass}`} />
                                {isCheckedOut ? 'Izin Keluar Terverifikasi' : 'E-Badge Aktif Anda'}
                            </span>
                            <span className="text-[11px] font-mono font-bold text-white/90">
                                #{badge.ticket_code}
                            </span>
                        </div>

                        <p className="text-xs sm:text-sm font-bold text-white truncate">
                            {badge.visitor_name}
                        </p>
                        <p className="text-[11px] text-zinc-300/85 truncate">
                            {badge.institution} • {zone.shortLabel}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleDismiss}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                    title="Hapus pengingat E-Badge di perangkat ini"
                    aria-label="Tutup pengingat E-Badge"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <span className="text-[11px] text-zinc-300/80 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">
                        {isCheckedOut ? 'Kunjungan selesai, simpan atau lihat kembali badge Anda.' : 'Tersimpan di perangkat ini selama kunjungan.'}
                    </span>
                </span>

                <Link
                    href={route('guest.ticket', badge.ticket_code)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-zinc-950 hover:bg-sky-50 font-extrabold text-xs shadow-sm transition-all active:scale-95 shrink-0"
                >
                    <span>Buka E-Badge</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>
        </div>
    );
}
