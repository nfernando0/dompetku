export type ColorName = 'emerald' | 'blue' | 'amber' | 'violet' | 'rose' | 'pink' | 'slate';
export type CurrencyCode = 'IDR' | 'JPY' | 'USD' | 'SGD' | 'EUR' | 'MYR';

export const CURRENCY_OPTIONS: { value: CurrencyCode; label: string }[] = [
    { value: 'IDR', label: 'IDR (Rupiah)' },
    { value: 'JPY', label: 'JPY (Yen Jepang)' },
    { value: 'USD', label: 'USD (Dolar AS)' },
    { value: 'SGD', label: 'SGD (Dolar Singapura)' },
    { value: 'EUR', label: 'EUR (Euro)' },
    { value: 'MYR', label: 'MYR (Ringgit)' },
];

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'user' | 'admin';
    created_at?: string;
    wallets_count?: number;
    expenses_count?: number;
}

export interface Wallet {
    id: number;
    user_id: number;
    name: string;
    balance: string;
    color: ColorName;
    expenses_count?: number;
}

export interface Category {
    id: number;
    user_id: number;
    name: string;
    color: ColorName;
    expenses_count?: number;
}

export interface Expense {
    id: number;
    user_id: number;
    wallet_id: number;
    category_id: number | null;
    title: string;
    notes: string | null;
    currency?: CurrencyCode;
    original_amount?: string | null;
    exchange_rate?: string;
    amount: string;
    spent_at: string;
    user?: User;
    wallet?: Wallet;
    category?: Category | null;
}

export interface CategorySummary {
    id: number;
    name: string;
    color: ColorName;
    total: string;
    count: number;
}

export interface SharedProps {
    name: string;
    auth?: {
        user?: User | null;
    };
    status?: string | null;
    [key: string]: unknown;
}

export function formatRupiah(value: string | number): string {
    const num = typeof value === 'string' ? Number.parseFloat(value) : value;
    if (Number.isNaN(num)) {
        return 'Rp 0';
    }
    const sign = num < 0 ? '-' : '';
    const abs = Math.abs(num);
    const hasFraction = Math.abs(abs % 1) > 0.001;
    const formatted = new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: hasFraction ? 2 : 0,
        maximumFractionDigits: hasFraction ? 2 : 0,
    }).format(abs);
    return `${sign}Rp ${formatted}`;
}

export function formatCurrency(value: string | number, currency = 'IDR'): string {
    if (!currency || currency === 'IDR') {
        return formatRupiah(value);
    }
    const num = typeof value === 'string' ? Number.parseFloat(value) : value;
    if (Number.isNaN(num)) {
        return `0 ${currency}`;
    }
    const sign = num < 0 ? '-' : '';
    const abs = Math.abs(num);
    const hasFraction = Math.abs(abs % 1) > 0.001;
    const formatted = new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: hasFraction ? 2 : 0,
        maximumFractionDigits: hasFraction ? 2 : 0,
    }).format(abs);
    return `${sign}${formatted} ${currency}`;
}

export function formatDateId(dateStr: string): string {
    if (!dateStr) return '-';
    const [year, month, day] = dateStr.split('-').map(Number);
    if (!year || !month || !day) return dateStr;
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export const COLOR_OPTIONS: { value: ColorName; label: string }[] = [
    { value: 'emerald', label: 'Hijau' },
    { value: 'blue', label: 'Biru' },
    { value: 'amber', label: 'Kuning' },
    { value: 'violet', label: 'Ungu' },
    { value: 'rose', label: 'Merah' },
    { value: 'pink', label: 'Pink' },
    { value: 'slate', label: 'Abu-abu' },
];

export const WALLET_COLORS: { value: ColorName; label: string }[] = COLOR_OPTIONS.filter((c) => c.value !== 'pink');

export const COLOR_CLASSES: Record<
    string,
    { badge: string; dot: string; bar: string; border: string; bgSoft: string }
> = {
    emerald: {
        badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
        dot: 'bg-emerald-500',
        bar: 'bg-emerald-500',
        border: 'border-emerald-200',
        bgSoft: 'bg-emerald-50/60',
    },
    blue: {
        badge: 'bg-blue-50 text-blue-700 ring-blue-600/20',
        dot: 'bg-blue-500',
        bar: 'bg-blue-500',
        border: 'border-blue-200',
        bgSoft: 'bg-blue-50/60',
    },
    amber: {
        badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
        dot: 'bg-amber-500',
        bar: 'bg-amber-500',
        border: 'border-amber-200',
        bgSoft: 'bg-amber-50/60',
    },
    violet: {
        badge: 'bg-violet-50 text-violet-700 ring-violet-600/20',
        dot: 'bg-violet-500',
        bar: 'bg-violet-500',
        border: 'border-violet-200',
        bgSoft: 'bg-violet-50/60',
    },
    rose: {
        badge: 'bg-rose-50 text-rose-700 ring-rose-600/20',
        dot: 'bg-rose-500',
        bar: 'bg-rose-500',
        border: 'border-rose-200',
        bgSoft: 'bg-rose-50/60',
    },
    pink: {
        badge: 'bg-pink-50 text-pink-700 ring-pink-600/20',
        dot: 'bg-pink-500',
        bar: 'bg-pink-500',
        border: 'border-pink-200',
        bgSoft: 'bg-pink-50/60',
    },
    slate: {
        badge: 'bg-slate-100 text-slate-700 ring-slate-600/20',
        dot: 'bg-slate-500',
        bar: 'bg-slate-500',
        border: 'border-slate-200',
        bgSoft: 'bg-slate-50/60',
    },
};

export function getColorClass(color?: string) {
    return COLOR_CLASSES[color ?? 'slate'] ?? COLOR_CLASSES.slate;
}
