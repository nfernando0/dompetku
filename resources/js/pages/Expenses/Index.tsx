import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { Nominal, NominalToggleButton, useNominalVisibility } from '../../components/Nominal';
import { RupiahInput } from '../../components/RupiahInput';
import AppLayout from '../../layouts/AppLayout';
import {
    type Category,
    CURRENCY_OPTIONS,
    type CurrencyCode,
    type Expense,
    formatDateId,
    formatRupiah,
    getColorClass,
    type Wallet,
} from '../../types/dompetku';

interface ExpenseFilters {
    search?: string;
    wallet_id?: number;
    category_id?: number;
    month?: string;
}

interface ExpensesIndexProps {
    expenses: Expense[];
    wallets: Wallet[];
    categories: Category[];
    filters: ExpenseFilters;
    filteredTotal: string;
    rates?: Record<string, string>;
    today: string;
}

export default function ExpensesIndex({
    expenses,
    wallets,
    categories,
    filters,
    filteredTotal,
    rates = {},
    today,
}: ExpensesIndexProps) {
    const { visible } = useNominalVisibility();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

    const [search, setSearch] = useState(filters.search ?? '');
    const [walletId, setWalletId] = useState(filters.wallet_id ? String(filters.wallet_id) : '');
    const [categoryId, setCategoryId] = useState(filters.category_id ? String(filters.category_id) : '');
    const [month, setMonth] = useState(filters.month ?? '');

    const createForm = useForm({
        wallet_id: wallets[0]?.id ? String(wallets[0].id) : '',
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        title: '',
        notes: '',
        currency: 'IDR' as CurrencyCode,
        amount: '',
        spent_at: today,
    });

    const editForm = useForm({
        wallet_id: '',
        category_id: '',
        title: '',
        notes: '',
        amount: '',
        spent_at: '',
    });

    const importForm = useForm<{ wallet_id: string; file: File | null }>({
        wallet_id: wallets[0]?.id ? String(wallets[0].id) : '',
        file: null,
    });

    function applyFilters(e: FormEvent) {
        e.preventDefault();
        router.get(
            '/dashboard/expenses',
            {
                search: search || undefined,
                wallet_id: walletId || undefined,
                category_id: categoryId || undefined,
                month: month || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function resetFilters() {
        setSearch('');
        setWalletId('');
        setCategoryId('');
        setMonth('');
        router.get('/dashboard/expenses', {}, { preserveState: true, preserveScroll: true });
    }

    function submitCreate(e: FormEvent) {
        e.preventDefault();
        createForm.post('/dashboard/expenses', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.setData({
                    ...createForm.data,
                    title: '',
                    notes: '',
                    amount: '',
                });
                setShowCreateModal(false);
            },
        });
    }

    function openEdit(expense: Expense) {
        setEditingExpense(expense);
        editForm.setData({
            wallet_id: String(expense.wallet_id),
            category_id: expense.category_id ? String(expense.category_id) : '',
            title: expense.title,
            notes: expense.notes ?? '',
            amount: expense.amount,
            spent_at: expense.spent_at,
        });
    }

    function submitEdit(e: FormEvent) {
        e.preventDefault();
        if (!editingExpense) return;
        editForm.put(`/dashboard/expenses/${editingExpense.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingExpense(null);
            },
        });
    }

    function submitImport(e: FormEvent) {
        e.preventDefault();
        importForm.post('/dashboard/expenses/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                importForm.setData({ ...importForm.data, file: null });
                setShowImportModal(false);
            },
        });
    }

    function handleDelete(expense: Expense) {
        if (
            window.confirm(
                `Hapus pengeluaran "${expense.title}" sebesar ${formatRupiah(expense.amount)}? Saldo dompet akan dikembalikan.`,
            )
        ) {
            router.delete(`/dashboard/expenses/${expense.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout title="Pengeluaran">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Catatan Pengeluaran</h1>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                            Total sesuai filter:{' '}
                            <strong className="font-semibold text-rose-600">
                                <Nominal value={filteredTotal} />
                            </strong>{' '}
                            ({expenses.length} transaksi)
                            <NominalToggleButton />
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            disabled={wallets.length === 0}
                            onClick={() => setShowImportModal(true)}
                            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Import CSV
                        </button>
                        <a
                            href={`/dashboard/expenses/export?${new URLSearchParams(
                                Object.entries({
                                    search,
                                    wallet_id: walletId,
                                    category_id: categoryId,
                                    month,
                                }).filter(([, v]) => Boolean(v)),
                            ).toString()}`}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50"
                        >
                            Export CSV
                        </a>
                        <button
                            type="button"
                            disabled={wallets.length === 0}
                            onClick={() => setShowCreateModal(true)}
                            className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            + Catat Pengeluaran
                        </button>
                    </div>
                </div>

                <form
                    onSubmit={applyFilters}
                    className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5"
                >
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari judul pengeluaran..."
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    />

                    <select
                        value={walletId}
                        onChange={(e) => setWalletId(e.target.value)}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    >
                        <option value="">Semua Dompet</option>
                        {wallets.map((w) => (
                            <option key={w.id} value={String(w.id)}>
                                {w.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    >
                        <option value="">Semua Kategori</option>
                        {categories.map((c) => (
                            <option key={c.id} value={String(c.id)}>
                                {c.name}
                            </option>
                        ))}
                    </select>

                    <input
                        type="month"
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    />

                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="flex-1 cursor-pointer rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
                        >
                            Filter
                        </button>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="cursor-pointer rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Reset
                        </button>
                    </div>
                </form>

                {expenses.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <p className="text-sm text-slate-600">Tidak ada pengeluaran yang cocok dengan filter Anda.</p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                        <div className="divide-y divide-slate-100">
                            {expenses.map((expense) => {
                                const catColor = getColorClass(expense.category?.color);
                                return (
                                    <div
                                        key={expense.id}
                                        className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="text-sm font-semibold text-slate-900">{expense.title}</p>
                                                {expense.category && (
                                                    <span
                                                        className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${catColor.badge}`}
                                                    >
                                                        {expense.category.name}
                                                    </span>
                                                )}
                                            </div>
                                            {expense.notes && (
                                                <p className="mt-1 text-xs text-slate-500">{expense.notes}</p>
                                            )}
                                            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
                                                <span>{formatDateId(expense.spent_at)}</span>
                                                <span>&bull;</span>
                                                <span className="font-medium text-slate-700">
                                                    {expense.wallet?.name ?? 'Dompet'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-base font-semibold text-rose-600">
                                                    <Nominal value={expense.amount} prefix="-" />
                                                </p>
                                                {expense.currency &&
                                                    expense.currency !== 'IDR' &&
                                                    expense.original_amount && (
                                                        <p className="text-[11px] text-slate-500">
                                                            <Nominal
                                                                value={expense.original_amount}
                                                                currency={expense.currency}
                                                            />
                                                        </p>
                                                    )}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(expense)}
                                                    className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                                >
                                                    Ubah
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(expense)}
                                                    className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {showImportModal && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitImport} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">Import Pengeluaran dari CSV</h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Unggah file CSV mutasi atau rekap transaksi. Saldo dompet terpilih otomatis terpotong.
                            </p>

                            <div className="mt-4 space-y-3.5">
                                <div>
                                    <label htmlFor="imp-wallet" className="block text-xs font-medium text-slate-700">
                                        Dompet Tujuan
                                    </label>
                                    <select
                                        id="imp-wallet"
                                        value={importForm.data.wallet_id}
                                        onChange={(e) => importForm.setData('wallet_id', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    >
                                        {wallets.map((w) => (
                                            <option key={w.id} value={String(w.id)}>
                                                {w.name} ({visible ? formatRupiah(w.balance) : 'Rp ****'})
                                            </option>
                                        ))}
                                    </select>
                                    {importForm.errors.wallet_id && (
                                        <p className="mt-1 text-xs text-rose-600">{importForm.errors.wallet_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="imp-file" className="block text-xs font-medium text-slate-700">
                                        File CSV (maks. 2 MB)
                                    </label>
                                    <input
                                        id="imp-file"
                                        type="file"
                                        accept=".csv,text/csv"
                                        required
                                        onChange={(e) => importForm.setData('file', e.target.files?.[0] ?? null)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-slate-700"
                                    />
                                    {importForm.errors.file && (
                                        <p className="mt-1 text-xs text-rose-600">{importForm.errors.file}</p>
                                    )}
                                </div>

                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                                    <p className="font-semibold text-slate-700">Format Header CSV yang Didukung:</p>
                                    <code className="mt-1 block text-[11px] text-slate-700">
                                        Tanggal,Judul,Kategori,Nominal,Catatan
                                    </code>
                                    <code className="mt-0.5 block text-[11px] text-slate-500">
                                        2026-12-13,Makan Siang,Makanan &amp; Minuman,35000,Nasi padang
                                    </code>
                                </div>
                            </div>

                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowImportModal(false)}
                                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={importForm.processing}
                                    className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {importForm.processing ? 'Mengimpor...' : 'Mulai Import'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {showCreateModal && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitCreate} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">Catat Pengeluaran Baru</h2>

                            <div className="mt-4 space-y-3.5">
                                <div>
                                    <label htmlFor="exp-title" className="block text-xs font-medium text-slate-700">
                                        Keperluan / Judul
                                    </label>
                                    <input
                                        id="exp-title"
                                        type="text"
                                        required
                                        autoFocus
                                        value={createForm.data.title}
                                        onChange={(e) => createForm.setData('title', e.target.value)}
                                        placeholder="Contoh: Belanja mingguan"
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                    {createForm.errors.title && (
                                        <p className="mt-1 text-xs text-rose-600">{createForm.errors.title}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <label htmlFor="exp-cur" className="block text-xs font-medium text-slate-700">
                                            Mata Uang
                                        </label>
                                        <select
                                            id="exp-cur"
                                            value={createForm.data.currency}
                                            onChange={(e) =>
                                                createForm.setData('currency', e.target.value as CurrencyCode)
                                            }
                                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        >
                                            {CURRENCY_OPTIONS.map((cur) => (
                                                <option key={cur.value} value={cur.value}>
                                                    {cur.value}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="col-span-2">
                                        <label
                                            htmlFor="exp-amount"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Nominal ({createForm.data.currency})
                                        </label>
                                        {createForm.data.currency === 'IDR' ? (
                                            <RupiahInput
                                                id="exp-amount"
                                                required
                                                value={createForm.data.amount}
                                                onChange={(val) => createForm.setData('amount', val)}
                                                placeholder="50.000"
                                                className="mt-1"
                                            />
                                        ) : (
                                            <input
                                                id="exp-amount"
                                                type="number"
                                                min="1"
                                                step="any"
                                                required
                                                value={createForm.data.amount}
                                                onChange={(e) => createForm.setData('amount', e.target.value)}
                                                placeholder="1000"
                                                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                            />
                                        )}
                                        {createForm.data.currency !== 'IDR' &&
                                            createForm.data.amount &&
                                            rates[createForm.data.currency] && (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    &approx;{' '}
                                                    <Nominal
                                                        value={
                                                            (Number.parseFloat(createForm.data.amount) || 0) *
                                                            (Number.parseFloat(rates[createForm.data.currency]) || 1)
                                                        }
                                                    />
                                                </p>
                                            )}
                                        {createForm.errors.amount && (
                                            <p className="mt-1 text-xs text-rose-600">{createForm.errors.amount}</p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="exp-date" className="block text-xs font-medium text-slate-700">
                                        Tanggal
                                    </label>
                                    <input
                                        id="exp-date"
                                        type="date"
                                        required
                                        value={createForm.data.spent_at}
                                        onChange={(e) => createForm.setData('spent_at', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                    {createForm.errors.spent_at && (
                                        <p className="mt-1 text-xs text-rose-600">{createForm.errors.spent_at}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="exp-wallet"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Dompet
                                        </label>
                                        <select
                                            id="exp-wallet"
                                            value={createForm.data.wallet_id}
                                            onChange={(e) => createForm.setData('wallet_id', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        >
                                            {wallets.map((w) => (
                                                <option key={w.id} value={String(w.id)}>
                                                    {w.name} ({visible ? formatRupiah(w.balance) : 'Rp ******'})
                                                </option>
                                            ))}
                                        </select>
                                        {createForm.errors.wallet_id && (
                                            <p className="mt-1 text-xs text-rose-600">{createForm.errors.wallet_id}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="exp-category"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Kategori
                                        </label>
                                        <select
                                            id="exp-category"
                                            value={createForm.data.category_id}
                                            onChange={(e) => createForm.setData('category_id', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        >
                                            <option value="">Tanpa Kategori</option>
                                            {categories.map((c) => (
                                                <option key={c.id} value={String(c.id)}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="exp-notes" className="block text-xs font-medium text-slate-700">
                                        Catatan (opsional)
                                    </label>
                                    <textarea
                                        id="exp-notes"
                                        rows={2}
                                        value={createForm.data.notes}
                                        onChange={(e) => createForm.setData('notes', e.target.value)}
                                        placeholder="Detail tambahan..."
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {createForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {editingExpense && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitEdit} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">Ubah Pengeluaran</h2>

                            <div className="mt-4 space-y-3.5">
                                <div>
                                    <label
                                        htmlFor="edit-exp-title"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Keperluan / Judul
                                    </label>
                                    <input
                                        id="edit-exp-title"
                                        type="text"
                                        required
                                        value={editForm.data.title}
                                        onChange={(e) => editForm.setData('title', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                    {editForm.errors.title && (
                                        <p className="mt-1 text-xs text-rose-600">{editForm.errors.title}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="edit-exp-amount"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Nominal (Rp)
                                        </label>
                                        <RupiahInput
                                            id="edit-exp-amount"
                                            required
                                            value={editForm.data.amount}
                                            onChange={(val) => editForm.setData('amount', val)}
                                            className="mt-1"
                                        />
                                        {editForm.errors.amount && (
                                            <p className="mt-1 text-xs text-rose-600">{editForm.errors.amount}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="edit-exp-date"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Tanggal
                                        </label>
                                        <input
                                            id="edit-exp-date"
                                            type="date"
                                            required
                                            value={editForm.data.spent_at}
                                            onChange={(e) => editForm.setData('spent_at', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="edit-exp-wallet"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Dompet
                                        </label>
                                        <select
                                            id="edit-exp-wallet"
                                            value={editForm.data.wallet_id}
                                            onChange={(e) => editForm.setData('wallet_id', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        >
                                            {wallets.map((w) => (
                                                <option key={w.id} value={String(w.id)}>
                                                    {w.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="edit-exp-category"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Kategori
                                        </label>
                                        <select
                                            id="edit-exp-category"
                                            value={editForm.data.category_id}
                                            onChange={(e) => editForm.setData('category_id', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        >
                                            <option value="">Tanpa Kategori</option>
                                            {categories.map((c) => (
                                                <option key={c.id} value={String(c.id)}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-exp-notes"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Catatan (opsional)
                                    </label>
                                    <textarea
                                        id="edit-exp-notes"
                                        rows={2}
                                        value={editForm.data.notes}
                                        onChange={(e) => editForm.setData('notes', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingExpense(null)}
                                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {editForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
