import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import { AlertTriangle, ArrowRight, CheckCircle2, Ticket as TicketIcon, Trash2, X } from 'lucide-react';
import { clearActiveBadge, getActiveBadge, SavedBadge } from '@/lib/activeBadge';
import { getVisitZone } from '@/lib/zones';
import { handleSpotlightMove } from '@/lib/spotlight';

interface ActiveBadgeBannerProps {
    className?: string;
    onDismiss?: () => void;
}

export default function ActiveBadgeBanner({ className = '', onDismiss }: ActiveBadgeBannerProps) {
    const [badge, setBadge] = useState<SavedBadge | null>(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    useEffect(() => {
        setBadge(getActiveBadge());
    }, []);

    useEffect(() => {
        if (!isConfirmOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isConfirmOpen]);

    if (!badge) return null;

    const zone = getVisitZone(badge.visit_zone);
    const isCheckedOut = badge.status === 'checked_out';

    const handleConfirmDismiss = () => {
        clearActiveBadge();
        setBadge(null);
        setIsConfirmOpen(false);
        onDismiss?.();
    };

    return (
        <>
            <div
                onMouseMove={handleSpotlightMove}
                style={{ '--spotlight-color': zone.spotlightRgba } as React.CSSProperties}
                className={`group relative rounded-2xl border p-3.5 sm:p-4 shadow-lg pln-spotlight pln-card-hover ${zone.accentBorderClass} ${className}`}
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
                        onClick={() => setIsConfirmOpen(true)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors active:scale-95 shrink-0"
                        title="Hapus pengingat E-Badge di perangkat ini"
                        aria-label="Hapus pengingat E-Badge"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-zinc-300/80 flex items-center gap-1.5 min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">
                            {isCheckedOut ? 'Kunjungan selesai, simpan atau lihat kembali badge Anda.' : 'Tersimpan di perangkat ini selama kunjungan.'}
                        </span>
                    </span>

                    <Link
                        href={route('guest.ticket', badge.ticket_code)}
                        className="group/btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-zinc-950 hover:bg-sky-50 font-extrabold text-xs shadow-sm transition-all active:scale-95 shrink-0"
                    >
                        <span>Buka E-Badge</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                    </Link>
                </div>
            </div>

            {/* Confirmation Modal rendered in body portal so parent spacing/stacking never clips it */}
            {isConfirmOpen && typeof document !== 'undefined' && createPortal(
                <div
                    className="fixed inset-0 z-[100] m-0 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
                    onClick={() => setIsConfirmOpen(false)}
                >
                    <div
                        className="bg-[#071526] border border-sky-800/80 rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 text-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3 className="text-sm sm:text-base font-extrabold text-white">
                                    Hapus Pengingat E-Badge?
                                </h3>
                                <p className="text-xs text-sky-200/75 mt-1 leading-relaxed">
                                    Pengingat cepat untuk tiket <span className="font-mono font-bold text-white">#{badge.ticket_code}</span> akan dihapus dari browser perangkat ini.
                                </p>
                            </div>
                        </div>

                        <div className="p-3 rounded-xl bg-sky-950/60 border border-sky-800/60 text-[11px] text-sky-200/80 leading-relaxed">
                            Jangan khawatir — data E-Badge Anda tetap aman di sistem dan dapat dibuka kembali kapan saja lewat tombol pencarian menggunakan <strong>Nomor HP</strong> atau <strong>Kode Tiket</strong>.
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={() => setIsConfirmOpen(false)}
                                className="px-4 py-2.5 rounded-xl border border-sky-800 text-xs font-semibold text-sky-300 hover:text-white hover:bg-sky-950 transition-colors active:scale-95"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDismiss}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-500/20 transition-all active:scale-95"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Ya, Hapus Pengingat</span>
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}
