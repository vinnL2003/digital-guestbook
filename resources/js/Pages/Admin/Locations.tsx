import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { OfficeLocation, PageProps, User } from '@/types';
import {
    Building2,
    Plus,
    Edit2,
    Trash2,
    CheckCircle2,
    XCircle,
    MapPin,
    Users,
    Layers,
    ExternalLink,
    Copy,
    Check,
    X,
    Shield,
    UserPlus,
    KeyRound,
    Zap,
    Image as ImageIcon,
    Upload,
    RotateCcw,
} from 'lucide-react';

const DEFAULT_ULTG_OPTIONS = [
    'ULTG Lopana',
    'ULTG Sawangan',
    'ULTG Kotamobagu',
    'ULTG Gorontalo',
];

interface LocationsProps {
    locations: OfficeLocation[];
    ultgOptions?: string[];
}

export default function Locations({ auth, locations, ultgOptions = DEFAULT_ULTG_OPTIONS }: PageProps<LocationsProps>) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingLocation, setEditingLocation] = useState<OfficeLocation | null>(null);
    const [managingUsersLocationId, setManagingUsersLocationId] = useState<number | null>(null);
    const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
    const [copiedLoginSlug, setCopiedLoginSlug] = useState<string | null>(null);
    const [slugTouched, setSlugTouched] = useState(false);
    const [selectedUltgFilter, setSelectedUltgFilter] = useState<string>('ALL');
    const [addLogoPreview, setAddLogoPreview] = useState<string | null>(null);
    const [editLogoPreview, setEditLogoPreview] = useState<string | null>(null);

    const origin = typeof window !== 'undefined' ? window.location.origin : '';

    const activeManagingLocation = managingUsersLocationId
        ? locations.find((l) => l.id === managingUsersLocationId) ?? null
        : null;

    const filteredLocations = locations.filter((loc) => {
        if (selectedUltgFilter === 'ALL') return true;
        if (selectedUltgFilter === 'HEAD_OFFICE') return loc.is_head_office;
        return loc.ultg === selectedUltgFilter;
    });

    const addForm = useForm({
        name: '',
        slug: '',
        ultg: '',
        address: '',
        contact_phone: '',
        welcome_title: '',
        welcome_subtitle: '',
        logo: null as File | null,
        seed_default_divisions: true,
        admin_name: '',
        admin_email: '',
        admin_password: '',
    });

    const editForm = useForm({
        _method: 'put' as const,
        name: '',
        slug: '',
        ultg: '',
        address: '',
        contact_phone: '',
        welcome_title: '',
        welcome_subtitle: '',
        announcement_text: '',
        logo: null as File | null,
        remove_logo: false as boolean,
    });

    const userForm = useForm({
        name: '',
        email: '',
        password: '',
        role: 'admin' as 'admin' | 'operator',
    });

    const generateSlugFromName = (name: string) => {
        return name
            .toLowerCase()
            .replace(/^gardu\s+induk\s+/i, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    };

    const handleNameChangeAdd = (val: string) => {
        const autoSlug = generateSlugFromName(val);
        addForm.setData((prev) => ({
            ...prev,
            name: val,
            slug: slugTouched ? prev.slug : autoSlug,
            welcome_title: val ? `Buku Tamu Digital ${val}` : '',
        }));
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post(route('admin.locations.store'), {
            forceFormData: true,
            onSuccess: () => {
                setIsAddModalOpen(false);
                setSlugTouched(false);
                setAddLogoPreview(null);
                addForm.reset();
            },
            preserveScroll: true,
        });
    };

    const handleOpenEdit = (loc: OfficeLocation) => {
        setEditingLocation(loc);
        setEditLogoPreview(null);
        editForm.setData({
            _method: 'put',
            name: loc.name,
            slug: loc.slug,
            ultg: loc.ultg || '',
            address: loc.address || '',
            contact_phone: loc.contact_phone || '',
            welcome_title: loc.welcome_title || '',
            welcome_subtitle: loc.welcome_subtitle || '',
            announcement_text: loc.announcement_text || '',
            logo: null,
            remove_logo: false,
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingLocation) return;
        editForm.post(route('admin.locations.update', editingLocation.id), {
            forceFormData: true,
            onSuccess: () => {
                setEditingLocation(null);
                setEditLogoPreview(null);
            },
            preserveScroll: true,
        });
    };

    const handleToggleLocation = (loc: OfficeLocation) => {
        router.patch(route('admin.locations.toggle', loc.id), {}, {
            preserveScroll: true,
        });
    };

    const handleDeleteLocation = (loc: OfficeLocation) => {
        if (confirm(`Yakin ingin menghapus ${loc.name}? Semua divisi dan akun pada lokasi ini juga akan dihapus.`)) {
            router.delete(route('admin.locations.destroy', loc.id), {
                preserveScroll: true,
            });
        }
    };

    const handleCopyUrl = (loc: OfficeLocation) => {
        const url = loc.is_head_office ? `${origin}/` : `${origin}/gi-${loc.slug}`;
        navigator.clipboard.writeText(url);
        setCopiedSlug(loc.slug);
        setTimeout(() => setCopiedSlug(null), 2000);
    };

    const handleCopyLoginUrl = (loc: OfficeLocation) => {
        const url = loc.is_head_office ? `${origin}/login` : `${origin}/gi-${loc.slug}/login`;
        navigator.clipboard.writeText(url);
        setCopiedLoginSlug(loc.slug);
        setTimeout(() => setCopiedLoginSlug(null), 2000);
    };

    const handleAddUserSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeManagingLocation) return;
        userForm.post(route('admin.locations.users.store', activeManagingLocation.id), {
            onSuccess: () => userForm.reset(),
            preserveScroll: true,
        });
    };

    const handleToggleLocationUser = (locId: number, u: User) => {
        router.patch(route('admin.locations.users.toggle', { location: locId, user: u.id }), {}, {
            preserveScroll: true,
        });
    };

    const handleDeleteLocationUser = (locId: number, u: User) => {
        if (confirm(`Hapus akun ${u.name} (${u.email})?`)) {
            router.delete(route('admin.locations.users.destroy', { location: locId, user: u.id }), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-400/30 text-[11px] font-bold">
                                <Zap className="w-3 h-3 text-amber-500" />
                                Pengawasan UPT Manado
                            </span>
                        </div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight">
                            Master Kantor UPT & Gardu Induk
                        </h2>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            Kelola info detail kantor, URL registrasi tamu, portal login terpisah, serta akun Admin & Operator untuk seluruh unit.
                        </p>
                    </div>

                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs sm:text-sm font-semibold shadow-md shadow-brand-500/20 transition-all hover:scale-[1.02] active:scale-95 self-start sm:self-auto shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Tambah Gardu Induk</span>
                    </button>
                </div>
            }
        >
            <Head title="Master Kantor UPT & Gardu Induk - Buku Tamu Digital" />

            <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

                {/* Architecture Explanation Card */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#E7F6F9]/75 dark:bg-[#0B3543]/70 border border-[#14A2BA]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-[#125D72] dark:text-[#E7F6F9] space-y-1">
                        <p className="font-bold text-sm text-[#125D72] dark:text-white">
                            Isolasi Portal Login, Logo, Kata Sambutan & ULTG Per Kantor
                        </p>
                        <p className="leading-relaxed opacity-90">
                            Setiap kantor memiliki logo unit, kata sambutan halaman awal, URL tamu mandiri, dan portal login terpisah (<code className="font-mono font-bold">/login</code> atau <code className="font-mono font-bold">/gi-slug/login</code>). Gardu Induk dikelompokkan berdasarkan ULTG pengawasannya.
                        </p>
                    </div>
                </div>

                {/* Filter ULTG Pills */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {[
                        { key: 'ALL', label: `Semua Lokasi (${locations.length})` },
                        { key: 'HEAD_OFFICE', label: 'Kantor Induk' },
                        ...ultgOptions.map((u) => ({
                            key: u,
                            label: `${u} (${locations.filter((l) => l.ultg === u).length})`,
                        })),
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setSelectedUltgFilter(tab.key)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                                selectedUltgFilter === tab.key
                                    ? 'bg-[#125D72] text-white border-[#125D72] shadow-sm'
                                    : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-[#D9D9D9] dark:border-zinc-800 hover:border-[#14A2BA]'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Location Cards Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {filteredLocations.map((loc) => {
                        const publicPath = loc.is_head_office ? '/' : `/gi-${loc.slug}`;
                        const checkInPath = loc.is_head_office ? '/check-in' : `/gi-${loc.slug}/check-in`;
                        const loginPath = loc.is_head_office ? '/login' : `/gi-${loc.slug}/login`;
                        const publicUrl = `${origin}${publicPath}`;
                        const loginUrl = `${origin}${loginPath}`;
                        const isCopied = copiedSlug === loc.slug;
                        const isLoginCopied = copiedLoginSlug === loc.slug;

                        return (
                            <div
                                key={loc.id}
                                className={`p-5 sm:p-6 rounded-3xl border-2 bg-white dark:bg-zinc-900 pln-card-hover ${
                                    loc.is_active
                                        ? loc.is_head_office
                                            ? 'border-[#125D72]/50 dark:border-[#14A2BA]/50 shadow-sm'
                                            : 'border-[#14A2BA]/40 dark:border-zinc-800 hover:border-[#14A2BA] shadow-sm'
                                        : 'border-zinc-300/70 dark:border-zinc-800/60 opacity-65 bg-zinc-50 dark:bg-zinc-950'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3 min-w-0">
                                        <div className="w-11 h-11 rounded-2xl bg-[#082732] border border-[#14A2BA]/40 flex items-center justify-center p-1.5 shrink-0">
                                            <img
                                                src={loc.logo_url || '/images/Logo_UPT_Manado.png'}
                                                alt={`Logo ${loc.name}`}
                                                className="max-h-full max-w-full object-contain"
                                            />
                                        </div>

                                        <div className="space-y-1.5 min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                    loc.is_head_office
                                                        ? 'bg-[#E7F6F9] text-[#125D72] dark:bg-[#125D72]/50 dark:text-[#E7F6F9] border border-[#14A2BA]/40'
                                                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                                }`}>
                                                    {loc.is_head_office ? 'Kantor Induk' : 'Gardu Induk'}
                                                </span>
                                                {loc.ultg && (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#14A2BA]/15 text-[#125D72] dark:text-[#E7F6F9] border border-[#14A2BA]/35">
                                                        {loc.ultg}
                                                    </span>
                                                )}
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                    loc.is_active
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                                }`}>
                                                    {loc.is_active ? 'Aktif' : 'Non-Aktif'}
                                                </span>
                                            </div>

                                            <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white leading-snug">
                                                {loc.name}
                                            </h3>

                                            {loc.address && (
                                                <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                                                    <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                                    <span>{loc.address}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                        <button
                                            onClick={() => handleOpenEdit(loc)}
                                            className="p-1.5 text-zinc-400 hover:text-brand-500 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                                            title="Edit Info Kantor"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        {!loc.is_head_office && (
                                            <button
                                                onClick={() => handleDeleteLocation(loc)}
                                                className="p-1.5 text-zinc-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                                                title="Hapus Gardu Induk"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Direct Public Link & Isolated Login Box */}
                                <div className="mt-4 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 space-y-2.5">
                                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                                        <span>URL Halaman Tamu Mandiri:</span>
                                        <span className="font-mono text-[10px] text-brand-600 dark:text-brand-400">
                                            Form: {checkInPath}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            readOnly
                                            value={publicUrl}
                                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-800 dark:text-zinc-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleCopyUrl(loc)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-200/70 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors shrink-0"
                                        >
                                            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                            <span>{isCopied ? 'Disalin' : 'Salin'}</span>
                                        </button>
                                        <a
                                            href={publicPath}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition-colors shrink-0"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>Buka</span>
                                        </a>
                                    </div>

                                    <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between gap-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                                        <span>Portal Login Admin & Operator:</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            readOnly
                                            value={loginUrl}
                                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-800 dark:text-zinc-200"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleCopyLoginUrl(loc)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-200/70 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors shrink-0"
                                        >
                                            {isLoginCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                            <span>{isLoginCopied ? 'Disalin' : 'Salin'}</span>
                                        </button>
                                        <a
                                            href={loginPath}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white text-xs font-semibold transition-colors shrink-0"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>Login</span>
                                        </a>
                                    </div>
                                </div>

                                {/* Stats Pills */}
                                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                                    <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/70 dark:border-zinc-800">
                                        <p className="text-sm font-black text-zinc-900 dark:text-white">{loc.active_visits_count ?? 0}</p>
                                        <p className="text-[10px] text-zinc-500">Di Lokasi</p>
                                    </div>
                                    <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/70 dark:border-zinc-800">
                                        <p className="text-sm font-black text-zinc-900 dark:text-white">{loc.visits_count ?? 0}</p>
                                        <p className="text-[10px] text-zinc-500">Total Tamu</p>
                                    </div>
                                    <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/70 dark:border-zinc-800">
                                        <p className="text-sm font-black text-zinc-900 dark:text-white">{loc.divisions_count ?? 0}</p>
                                        <p className="text-[10px] text-zinc-500">Divisi</p>
                                    </div>
                                    <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/70 dark:border-zinc-800">
                                        <p className="text-sm font-black text-zinc-900 dark:text-white">{loc.users_count ?? 0}</p>
                                        <p className="text-[10px] text-zinc-500">Akun</p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2 flex-wrap">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            userForm.reset();
                                            setManagingUsersLocationId(loc.id);
                                        }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-bold transition-colors"
                                    >
                                        <Users className="w-3.5 h-3.5" />
                                        <span>Kelola Akun Admin & Operator ({loc.users?.length ?? loc.users_count ?? 0})</span>
                                    </button>

                                    {!loc.is_head_office && (
                                        <button
                                            type="button"
                                            onClick={() => handleToggleLocation(loc)}
                                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                                                loc.is_active
                                                    ? 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                                    : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950'
                                            }`}
                                        >
                                            {loc.is_active ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                                            <span>{loc.is_active ? 'Nonaktifkan' : 'Aktifkan'}</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Modal Tambah Gardu Induk */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-brand-500" />
                                <span>Tambah Gardu Induk Baru</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsAddModalOpen(false)}
                                className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAddSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        Nama Gardu Induk <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={addForm.data.name}
                                        onChange={(e) => handleNameChangeAdd(e.target.value)}
                                        placeholder="Contoh: Gardu Induk Bitung"
                                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                    />
                                    {addForm.errors.name && <p className="text-rose-500 text-xs mt-1">{addForm.errors.name}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        Slug URL (`/gi-slug`) <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={addForm.data.slug}
                                        onChange={(e) => {
                                            setSlugTouched(true);
                                            addForm.setData('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''));
                                        }}
                                        placeholder="bitung"
                                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 font-mono text-xs sm:text-sm text-zinc-900 dark:text-white"
                                    />
                                    {addForm.errors.slug && <p className="text-rose-500 text-xs mt-1">{addForm.errors.slug}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        ULTG Pengawasan
                                    </label>
                                    <select
                                        value={addForm.data.ultg}
                                        onChange={(e) => addForm.setData('ultg', e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                    >
                                        <option value="">-- Pilih ULTG --</option>
                                        {ultgOptions.map((u) => (
                                            <option key={u} value={u}>
                                                {u}
                                            </option>
                                        ))}
                                    </select>
                                    {addForm.errors.ultg && <p className="text-rose-500 text-xs mt-1">{addForm.errors.ultg}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        Nomor Telepon / Kontak GI
                                    </label>
                                    <input
                                        type="text"
                                        value={addForm.data.contact_phone}
                                        onChange={(e) => addForm.setData('contact_phone', e.target.value)}
                                        placeholder="Contoh: (0438) 123456"
                                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                    Alamat / Lokasi Gardu Induk
                                </label>
                                <input
                                    type="text"
                                    value={addForm.data.address}
                                    onChange={(e) => addForm.setData('address', e.target.value)}
                                    placeholder="Contoh: Jl. Raya Madidir, Kota Bitung"
                                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                />
                            </div>

                            {/* Logo Kantor Gardu Induk */}
                            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-[#082732] border border-[#14A2BA]/40 flex items-center justify-center p-1.5 shrink-0">
                                    <img
                                        src={addLogoPreview || '/images/Logo_UPT_Manado.png'}
                                        alt="Preview Logo GI"
                                        className="max-h-full max-w-full object-contain"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#125D72] hover:bg-[#14A2BA] text-white text-xs font-semibold cursor-pointer transition-colors">
                                        <Upload className="w-3.5 h-3.5" />
                                        <span>Upload Logo Kantor GI (Opsional)</span>
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                            onChange={(e) => {
                                                const f = e.target.files?.[0] ?? null;
                                                addForm.setData('logo', f);
                                                setAddLogoPreview(f ? URL.createObjectURL(f) : null);
                                            }}
                                            className="hidden"
                                        />
                                    </label>
                                    <p className="text-[10px] text-zinc-500 mt-1">Default memakai Logo UPT Manado jika kosong.</p>
                                    {addForm.errors.logo && <p className="text-rose-500 text-xs mt-1">{addForm.errors.logo}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                    Judul Halaman Sambutan Tamu
                                </label>
                                <input
                                    type="text"
                                    value={addForm.data.welcome_title}
                                    onChange={(e) => addForm.setData('welcome_title', e.target.value)}
                                    placeholder="Buku Tamu Digital Gardu Induk ..."
                                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                    Kata Sambutan Halaman Pertama
                                </label>
                                <textarea
                                    rows={2}
                                    value={addForm.data.welcome_subtitle}
                                    onChange={(e) => addForm.setData('welcome_subtitle', e.target.value)}
                                    placeholder="Kata sambutan awal saat tamu membuka halaman Gardu Induk..."
                                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white resize-none"
                                />
                            </div>

                            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={addForm.data.seed_default_divisions}
                                    onChange={(e) => addForm.setData('seed_default_divisions', e.target.checked)}
                                    className="mt-0.5 rounded text-brand-600 focus:ring-brand-500"
                                />
                                <span className="text-xs text-zinc-700 dark:text-zinc-300">
                                    Buat 5 divisi/ruangan standar GI otomatis (Ruang Kontrol, Supervisor, Switchyard, Pos Security, & Lainnya)
                                </span>
                            </label>

                            <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-sky-900 dark:text-sky-200">
                                        Akun Admin Kantor Gardu Induk <span className="text-rose-500">* (Wajib Diisi)</span>
                                    </span>
                                    <Shield className="w-4 h-4 text-sky-500 shrink-0" />
                                </div>

                                <div className="grid grid-cols-1 gap-2.5">
                                    <div>
                                        <input
                                            type="text"
                                            required
                                            value={addForm.data.admin_name}
                                            onChange={(e) => addForm.setData('admin_name', e.target.value)}
                                            placeholder="Nama Lengkap Admin GI *"
                                            className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                                        />
                                        {addForm.errors.admin_name && <p className="text-rose-500 text-xs mt-1">{addForm.errors.admin_name}</p>}
                                    </div>

                                    <div>
                                        <input
                                            type="email"
                                            required
                                            value={addForm.data.admin_email}
                                            onChange={(e) => addForm.setData('admin_email', e.target.value)}
                                            placeholder="Email Login Admin GI * (contoh: admin.bitung@bukutamu.com)"
                                            className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                                        />
                                        {addForm.errors.admin_email && <p className="text-rose-500 text-xs mt-1">{addForm.errors.admin_email}</p>}
                                    </div>

                                    <div>
                                        <input
                                            type="password"
                                            required
                                            minLength={6}
                                            value={addForm.data.admin_password}
                                            onChange={(e) => addForm.setData('admin_password', e.target.value)}
                                            placeholder="Kata Sandi Minimal 6 Karakter *"
                                            className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white"
                                        />
                                        {addForm.errors.admin_password && <p className="text-rose-500 text-xs mt-1">{addForm.errors.admin_password}</p>}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={addForm.processing}
                                    className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-500/20 disabled:opacity-50"
                                >
                                    {addForm.processing ? 'Menyimpan...' : 'Simpan Gardu Induk'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Edit Gardu Induk / Kantor */}
            {editingLocation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                                <Edit2 className="w-4 h-4 text-brand-500" />
                                <span>Edit {editingLocation.name}</span>
                            </h3>
                            <button
                                type="button"
                                onClick={() => setEditingLocation(null)}
                                className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            {/* Logo Upload & Preview */}
                            <div className="p-3.5 rounded-2xl bg-[#E7F6F9]/55 dark:bg-[#072530] border border-[#14A2BA]/35 flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-[#082732] border border-[#14A2BA]/40 flex items-center justify-center p-1.5 shrink-0">
                                    <img
                                        src={
                                            editForm.data.remove_logo
                                                ? '/images/Logo_UPT_Manado.png'
                                                : editLogoPreview || editingLocation.logo_url || '/images/Logo_UPT_Manado.png'
                                        }
                                        alt={`Logo ${editingLocation.name}`}
                                        className="max-h-full max-w-full object-contain"
                                    />
                                </div>
                                <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#125D72] hover:bg-[#14A2BA] text-white text-xs font-semibold cursor-pointer transition-colors">
                                            <ImageIcon className="w-3.5 h-3.5" />
                                            <span>Ubah Logo Kantor</span>
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                                                onChange={(e) => {
                                                    const f = e.target.files?.[0] ?? null;
                                                    editForm.setData((prev) => ({
                                                        ...prev,
                                                        logo: f,
                                                        remove_logo: false,
                                                    }));
                                                    setEditLogoPreview(f ? URL.createObjectURL(f) : null);
                                                }}
                                                className="hidden"
                                            />
                                        </label>

                                        {(editingLocation.logo_url || editLogoPreview) && !editForm.data.remove_logo && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditLogoPreview(null);
                                                    editForm.setData((prev) => ({
                                                        ...prev,
                                                        logo: null,
                                                        remove_logo: true,
                                                    }));
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                            >
                                                <RotateCcw className="w-3 h-3" />
                                                <span>Reset Default</span>
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">PNG, JPG, WEBP, atau SVG maks. 2 MB</p>
                                    {editForm.errors.logo && <p className="text-rose-500 text-xs">{editForm.errors.logo}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        Nama Kantor / Unit <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editForm.data.name}
                                        onChange={(e) => editForm.setData('name', e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        Slug URL {!editingLocation.is_head_office && <span className="text-rose-500">*</span>}
                                    </label>
                                    <input
                                        type="text"
                                        required={!editingLocation.is_head_office}
                                        readOnly={editingLocation.is_head_office}
                                        value={editForm.data.slug}
                                        onChange={(e) => editForm.setData('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''))}
                                        className={`w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 font-mono text-xs sm:text-sm text-zinc-900 dark:text-white ${editingLocation.is_head_office ? 'bg-zinc-100 dark:bg-zinc-900 opacity-70 cursor-not-allowed' : 'bg-zinc-50 dark:bg-zinc-950'}`}
                                    />
                                </div>
                            </div>

                            {!editingLocation.is_head_office && (
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        ULTG Pengawasan
                                    </label>
                                    <select
                                        value={editForm.data.ultg}
                                        onChange={(e) => editForm.setData('ultg', e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                    >
                                        <option value="">-- Pilih ULTG --</option>
                                        {ultgOptions.map((u) => (
                                            <option key={u} value={u}>
                                                {u}
                                            </option>
                                        ))}
                                    </select>
                                    {editForm.errors.ultg && <p className="text-rose-500 text-xs mt-1">{editForm.errors.ultg}</p>}
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        Alamat
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.data.address}
                                        onChange={(e) => editForm.setData('address', e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                        Nomor Telepon / Kontak
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.data.contact_phone}
                                        onChange={(e) => editForm.setData('contact_phone', e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                    Judul Sambutan
                                </label>
                                <input
                                    type="text"
                                    value={editForm.data.welcome_title}
                                    onChange={(e) => editForm.setData('welcome_title', e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                    Sub-Judul Sambutan
                                </label>
                                <textarea
                                    rows={3}
                                    value={editForm.data.welcome_subtitle}
                                    onChange={(e) => editForm.setData('welcome_subtitle', e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                                    Teks Pengumuman Lobi / Pos Keamanan
                                </label>
                                <input
                                    type="text"
                                    value={editForm.data.announcement_text}
                                    onChange={(e) => editForm.setData('announcement_text', e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-white"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingLocation(null)}
                                    className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-500/20 disabled:opacity-50"
                                >
                                    {editForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Kelola Akun Lokasi */}
            {activeManagingLocation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
                        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                            <div>
                                <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                                    <Users className="w-5 h-5 text-brand-500" />
                                    <span>Akun Admin & Operator — {activeManagingLocation.name}</span>
                                </h3>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                    Akun di bawah ini hanya dapat mengakses data tamu & pengaturan {activeManagingLocation.name}.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setManagingUsersLocationId(null)}
                                className="p-1 text-zinc-400 hover:text-zinc-600 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Existing Users List */}
                        <div className="space-y-2">
                            {(activeManagingLocation.users && activeManagingLocation.users.length > 0) ? (
                                activeManagingLocation.users.map((u) => (
                                    <div
                                        key={u.id}
                                        className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-bold text-zinc-900 dark:text-white">
                                                    {u.name}
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                    u.role === 'admin'
                                                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                                                        : 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                                }`}>
                                                    {u.role}
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                    u.is_active
                                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                                }`}>
                                                    {u.is_active ? 'Aktif' : 'Non-Aktif'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-zinc-500 font-mono truncate">{u.email}</p>
                                        </div>

                                        {u.id !== auth.user.id && (
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleLocationUser(activeManagingLocation.id, u)}
                                                    className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                                                >
                                                    {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteLocationUser(activeManagingLocation.id, u)}
                                                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                                                    title="Hapus Akun"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-zinc-500 text-center py-4">
                                    Belum ada akun petugas untuk lokasi ini.
                                </p>
                            )}
                        </div>

                        {/* Add User Form for Location */}
                        <form onSubmit={handleAddUserSubmit} className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                                <UserPlus className="w-4 h-4 text-brand-500" />
                                <span>Tambah Akun Baru untuk {activeManagingLocation.name}</span>
                            </h4>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    required
                                    value={userForm.data.name}
                                    onChange={(e) => userForm.setData('name', e.target.value)}
                                    placeholder="Nama Lengkap Petugas"
                                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                                />
                                <input
                                    type="email"
                                    required
                                    value={userForm.data.email}
                                    onChange={(e) => userForm.setData('email', e.target.value)}
                                    placeholder="Email Login (unik)"
                                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                                />
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={userForm.data.password}
                                    onChange={(e) => userForm.setData('password', e.target.value)}
                                    placeholder="Kata Sandi (min. 6 karakter)"
                                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                                />
                                <select
                                    value={userForm.data.role}
                                    onChange={(e) => userForm.setData('role', e.target.value as 'admin' | 'operator')}
                                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                                >
                                    <option value="admin">Admin ({activeManagingLocation.name})</option>
                                    <option value="operator">Operator / Security ({activeManagingLocation.name})</option>
                                </select>
                            </div>

                            {Object.values(userForm.errors).length > 0 && (
                                <p className="text-xs text-rose-500">{Object.values(userForm.errors)[0]}</p>
                            )}

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={userForm.processing}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold shadow-md shadow-brand-500/20 disabled:opacity-50"
                                >
                                    <KeyRound className="w-3.5 h-3.5" />
                                    <span>{userForm.processing ? 'Membuat Akun...' : 'Buat Akun Lokasi'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
