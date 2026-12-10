import { Visit, VisitZone } from '@/types';

export interface SavedBadge {
    ticket_code: string;
    visitor_name: string;
    institution: string;
    visit_zone?: VisitZone | null;
    status: 'checked_in' | 'checked_out';
    check_in_time: string;
    saved_at: number;
}

const STORAGE_KEY = 'pln_upt_manado_active_badge';
const CHECKED_IN_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam
const CHECKED_OUT_TTL_MS = 6 * 60 * 60 * 1000; // 6 jam

/**
 * Simpan informasi E-Badge aktif ke localStorage browser perangkat tamu.
 */
export function saveActiveBadge(visit: Visit): void {
    try {
        if (typeof window === 'undefined' || !window.localStorage) return;

        const payload: SavedBadge = {
            ticket_code: visit.ticket_code,
            visitor_name: visit.visitor_name,
            institution: visit.institution,
            visit_zone: visit.visit_zone,
            status: visit.status,
            check_in_time: visit.check_in_time,
            saved_at: Date.now(),
        };

        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
        // Abaikan jika browser memblokir localStorage (misal mode Private/Incognito ketat)
    }
}

/**
 * Ambil E-Badge tersimpan di perangkat jika masih dalam masa aktif.
 */
export function getActiveBadge(): SavedBadge | null {
    try {
        if (typeof window === 'undefined' || !window.localStorage) return null;

        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;

        const parsed = JSON.parse(raw) as SavedBadge;
        if (!parsed || !parsed.ticket_code || !parsed.saved_at) {
            clearActiveBadge();
            return null;
        }

        const age = Date.now() - parsed.saved_at;
        const maxAge = parsed.status === 'checked_out' ? CHECKED_OUT_TTL_MS : CHECKED_IN_TTL_MS;

        if (age > maxAge) {
            clearActiveBadge();
            return null;
        }

        return parsed;
    } catch {
        return null;
    }
}

/**
 * Hapus pengingat E-Badge dari perangkat.
 */
export function clearActiveBadge(): void {
    try {
        if (typeof window === 'undefined' || !window.localStorage) return;
        window.localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Ignore
    }
}
