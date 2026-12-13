import { Head, Link, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useState } from 'react';
import { NominalToggleButton, NominalVisibilityProvider } from '../components/Nominal';
import { ThemeToggle } from '../components/ThemeToggle';
import type { SharedProps } from '../types/dompetku';

interface AppLayoutProps {
    title: string;
    children: ReactNode;
}

interface NavItem {
    href: string;
    label: string;
    icon: ReactNode;
}

const MAIN_NAV: NavItem[] = [
    {
        href: '/dashboard',
        label: 'Dashboard',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <rect x="3" y="3" width="7" height="9" rx="1.5" />
                <rect x="14" y="3" width="7" height="5" rx="1.5" />
                <rect x="14" y="12" width="7" height="9" rx="1.5" />
                <rect x="3" y="16" width="7" height="5" rx="1.5" />
            </svg>
        ),
    },
    {
        href: '/dashboard/expenses',
        label: 'Pengeluaran',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" strokeLinecap="round" />
            </svg>
        ),
    },
    {
        href: '/dashboard/incomes',
        label: 'Pemasukan',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        href: '/dashboard/transfers',
        label: 'Transfer',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path
                    d="M7 16V4m0 0L3 8m4-4 4 4M17 8v12m0 0 4-4m-4 4-4-4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        ),
    },
    {
        href: '/dashboard/recurring',
        label: 'Tagihan Rutin',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round" />
            </svg>
        ),
    },
    {
        href: '/dashboard/budgets',
        label: 'Perencana Anggaran',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9" strokeLinecap="round" />
                <path d="M21 3v6h-6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
    },
    {
        href: '/dashboard/targets',
        label: 'Target',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            </svg>
        ),
    },
];

const MANAGE_NAV: NavItem[] = [
    {
        href: '/dashboard/wallets',
        label: 'Dompet',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
                <path d="M16 12h5" strokeLinecap="round" />
            </svg>
        ),
    },
    {
        href: '/dashboard/categories',
        label: 'Kategori',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <path d="M4 7h16M4 12h16M4 17h10" strokeLinecap="round" />
            </svg>
        ),
    },
    {
        href: '/dashboard/settings',
        label: 'Pengaturan',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.42 1.09H21a2 2 0 0 1 0 4h-.09c-.65.07-1.16.49-1.51 1.09Z" />
            </svg>
        ),
    },
];

function getInitials(name?: string): string {
    if (!name) return 'U';
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function AppLayout({ title, children }: AppLayoutProps) {
    const page = usePage<SharedProps>();
    const user = page.props.auth?.user;
    const toast = page.flash?.toast;
    const [visibleToast, setVisibleToast] = useState<string | null>(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (typeof toast === 'string' && toast.length > 0) {
            setVisibleToast(toast);
            const timer = window.setTimeout(() => setVisibleToast(null), 4000);
            return () => window.clearTimeout(timer);
        }
    }, [toast]);

    function renderNavLink(item: NavItem) {
        const active = item.href === '/dashboard' ? page.url === '/dashboard' : page.url.startsWith(item.href);
        return (
            <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                        ? 'bg-slate-900 text-white shadow-2xs dark:bg-emerald-600'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
            >
                <span className={active ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.label}</span>
            </Link>
        );
    }

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between bg-white dark:bg-slate-900">
            <div>
                <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5 dark:border-slate-800">
                    <Link
                        href="/dashboard"
                        onClick={() => setSidebarOpen(false)}
                        className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-slate-900 dark:text-white"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white shadow-2xs">
                            D
                        </span>
                        <span>Dompetku</span>
                    </Link>
                </div>

                <div className="space-y-6 px-3 py-5">
                    <div>
                        <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                            Menu Utama
                        </p>
                        <nav className="mt-2 space-y-1">{MAIN_NAV.map(renderNavLink)}</nav>
                    </div>

                    <div>
                        <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                            Kelola Data
                        </p>
                        <nav className="mt-2 space-y-1">{MANAGE_NAV.map(renderNavLink)}</nav>
                    </div>

                    {user?.role === 'admin' && (
                        <div>
                            <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                Administrasi
                            </p>
                            <nav className="mt-2 space-y-1">
                                <Link
                                    href="/dashboard/admin"
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                        page.url.startsWith('/dashboard/admin')
                                            ? 'bg-violet-600 text-white shadow-2xs'
                                            : 'text-violet-700 hover:bg-violet-50'
                                    }`}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        className="h-4 w-4"
                                    >
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                                    </svg>
                                    <span>Dashboard Admin</span>
                                </Link>
                            </nav>
                        </div>
                    )}
                </div>
            </div>

            {user && (
                <div className="border-t border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-semibold text-white dark:bg-emerald-600">
                            {getInitials(user.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                        </div>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        Keluar
                    </Link>
                </div>
            )}
        </div>
    );

    return (
        <NominalVisibilityProvider>
            <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <Head title={`${title} — Dompetku`} />

                <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
                    {sidebarContent}
                </aside>

                {sidebarOpen && (
                    <div className="fixed inset-0 z-40 flex lg:hidden">
                        <div
                            className="fixed inset-0 bg-slate-900/40 dark:bg-black/60"
                            onClick={() => setSidebarOpen(false)}
                            aria-hidden="true"
                        />
                        <aside className="relative z-50 w-64 border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
                            {sidebarContent}
                        </aside>
                    </div>
                )}

                <div className="flex min-h-screen flex-col lg:pl-64">
                    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                aria-label="Buka menu navigasi"
                                className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="h-4 w-4"
                                >
                                    <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
                                </svg>
                            </button>
                            <div className="flex items-center gap-2 text-sm">
                                <span className="hidden text-slate-400 sm:inline">Dompetku</span>
                                <span className="hidden text-slate-300 sm:inline dark:text-slate-600">/</span>
                                <span className="font-semibold text-slate-900 dark:text-white">{title}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <ThemeToggle className="border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800" />
                            <NominalToggleButton className="border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800" />
                            <Link
                                href="/dashboard/expenses"
                                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                            >
                                + Catat Pengeluaran
                            </Link>
                        </div>
                    </header>

                    {visibleToast && (
                        <div className="px-4 pt-4 sm:px-6">
                            <div
                                role="status"
                                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-2xs"
                            >
                                <span>{visibleToast}</span>
                                <button
                                    type="button"
                                    onClick={() => setVisibleToast(null)}
                                    className="cursor-pointer text-emerald-600 hover:text-emerald-900"
                                    aria-label="Tutup notifikasi"
                                >
                                    &times;
                                </button>
                            </div>
                        </div>
                    )}

                    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
                </div>
            </div>
        </NominalVisibilityProvider>
    );
}
