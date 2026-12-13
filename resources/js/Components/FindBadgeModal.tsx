import React, { FormEventHandler, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from '@inertiajs/react';
import { AlertCircle, Loader2, Search, Ticket as TicketIcon, X } from 'lucide-react';
import { OfficeLocation } from '@/types';

interface FindBadgeModalProps {
    isOpen: boolean;
    onClose: () => void;
    location?: OfficeLocation | null;
}

export default function FindBadgeModal({ isOpen, onClose, location }: FindBadgeModalProps) {
    const { data, setData, post, processing, errors, clearErrors, reset } = useForm({
        query: '',
    });

    useEffect(() => {
        if (!isOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    if (!isOpen || typeof document === 'undefined') return null;

    const handleClose = () => {
        clearErrors();
        reset();
        onClose();
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        const targetRoute = location && !location.is_head_office
            ? route('guest.gi.find-badge', location.slug)
            : route('guest.find-badge');

        post(targetRoute, {
            preserveScroll: true,
        });
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[100] m-0 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={handleClose}
        >
            <div
                className="bg-white dark:bg-[#0B3543] border border-[#D9D9D9] dark:border-[#14A2BA]/40 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-4 sm:p-5 border-b border-[#D9D9D9] dark:border-[#125D72] bg-[#E7F6F9] dark:bg-[#072530] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-[#14A2BA]/15 border border-[#14A2BA]/40 flex items-center justify-center text-[#125D72] dark:text-[#14A2BA] shrink-0">
                            <TicketIcon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-extrabold text-[#125D72] dark:text-white truncate">
                                Buka E-Badge Anda
                            </h3>
                            <p className="text-[11px] text-zinc-600 dark:text-[#E7F6F9]/75 truncate">
                                Cari berdasarkan Nomor HP/WhatsApp atau Kode Tiket
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="p-1.5 rounded-xl text-[#125D72] dark:text-[#E7F6F9]/80 hover:text-zinc-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#125D72]/60 border border-[#D9D9D9] dark:border-[#125D72] transition-colors shrink-0"
                        title="Tutup"
                        aria-label="Tutup pencarian E-Badge"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain">
                    <div>
                        <label
                            htmlFor="find-badge-query"
                            className="block text-xs font-bold uppercase tracking-wider text-[#125D72] dark:text-[#E7F6F9] mb-2"
                        >
                            Nomor WhatsApp / HP atau Kode Tiket <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#14A2BA]">
                                <Search className="w-4 h-4" />
                            </div>
                            <input
                                id="find-badge-query"
                                type="text"
                                required
                                autoFocus
                                value={data.query}
                                onChange={(e) => {
                                    setData('query', e.target.value);
                                    if (errors.query) clearErrors('query');
                                }}
                                placeholder="Contoh: 081234567890 atau VST-849201"
                                className="w-full pl-10 pr-4 py-3 min-h-[48px] rounded-2xl bg-[#E7F6F9]/55 dark:bg-[#061E27] border border-[#D9D9D9] dark:border-[#125D72] focus:border-[#14A2BA] focus:ring-2 focus:ring-[#14A2BA]/30 text-[#125D72] dark:text-white placeholder-zinc-400 dark:placeholder-[#D9D9D9]/50 text-base sm:text-sm transition-all"
                            />
                        </div>

                        {errors.query && (
                            <div className="mt-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-700/60 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-200">
                                <AlertCircle className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                                <span>{errors.query}</span>
                            </div>
                        )}
                    </div>

                    <p className="text-[11px] text-zinc-500 dark:text-[#E7F6F9]/75 leading-relaxed">
                        Gunakan nomor WhatsApp/HP yang Anda masukkan saat pendaftaran tamu (7 hari terakhir) atau kode tiket 6 karakter pada E-Badge Anda.
                    </p>

                    <div className="pt-1 flex items-center justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="px-4 py-2.5 rounded-xl border border-[#D9D9D9] dark:border-[#125D72] text-xs font-semibold text-zinc-700 dark:text-[#E7F6F9] hover:bg-zinc-100 dark:hover:bg-[#125D72]/50 transition-colors active:scale-95"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#125D72] to-[#14A2BA] hover:from-[#14A2BA] hover:to-[#2DB4CB] text-white text-xs font-bold shadow-lg shadow-[#14A2BA]/25 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Mencari...</span>
                                </>
                            ) : (
                                <>
                                    <Search className="w-4 h-4" />
                                    <span>Cari & Buka E-Badge</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body
    );
}
