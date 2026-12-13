import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { Nominal, NominalToggleButton } from '../../components/Nominal';
import { RupiahInput } from '../../components/RupiahInput';
import AppLayout from '../../layouts/AppLayout';
import { type Category, getColorClass } from '../../types/dompetku';

interface BudgetItem {
    id: number;
    category_id: number;
    month: string;
    amount: string;
    spent: string;
    remaining: string;
    daily_allowance?: string;
    category?: Category | null;
}

interface BudgetsIndexProps {
    budgets: BudgetItem[];
    categories: Category[];
    selectedMonth: string;
    remainingDays?: number;
    overallDailyAllowance?: string;
    totalBudget: string;
    totalSpent: string;
    totalRemaining: string;
}

export default function BudgetsIndex({
    budgets,
    categories,
    selectedMonth,
    remainingDays = 1,
    overallDailyAllowance = '0',
    totalBudget,
    totalSpent,
    totalRemaining,
}: BudgetsIndexProps) {
    const [showCreate, setShowCreate] = useState(false);
    const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);

    const budgetedCategoryIds = new Set(budgets.map((b) => b.category_id));
    const availableCategories = categories.filter((c) => !budgetedCategoryIds.has(c.id));

    const createForm = useForm({
        category_id: availableCategories[0]?.id ? String(availableCategories[0].id) : '',
        month: selectedMonth,
        amount: '',
    });

    const editForm = useForm({
        amount: '',
    });

    function handleMonthChange(nextMonth: string) {
        router.get(
            '/dashboard/budgets',
            { month: nextMonth || undefined },
            { preserveState: false, preserveScroll: true },
        );
    }

    function openCreateForm() {
        createForm.setData({
            category_id: availableCategories[0]?.id ? String(availableCategories[0].id) : '',
            month: selectedMonth,
            amount: '',
        });
        setShowCreate((prev) => !prev);
    }

    function submitCreate(e: FormEvent) {
        e.preventDefault();
        createForm.post('/dashboard/budgets', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.setData({ ...createForm.data, amount: '' });
                setShowCreate(false);
            },
        });
    }

    function openEdit(budget: BudgetItem) {
        setEditingBudget(budget);
        editForm.setData({ amount: budget.amount });
    }

    function submitEdit(e: FormEvent) {
        e.preventDefault();
        if (!editingBudget) return;
        editForm.put(`/dashboard/budgets/${editingBudget.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingBudget(null);
            },
        });
    }

    function handleDelete(budget: BudgetItem) {
        if (window.confirm(`Hapus anggaran untuk kategori "${budget.category?.name ?? 'Kategori'}"?`)) {
            router.delete(`/dashboard/budgets/${budget.id}`, { preserveScroll: true });
        }
    }

    const totalBudgetNum = Number.parseFloat(totalBudget) || 0;
    const totalSpentNum = Number.parseFloat(totalSpent) || 0;
    const overallPct = totalBudgetNum > 0 ? Math.min(100, Math.round((totalSpentNum / totalBudgetNum) * 100)) : 0;
    const isOverallOver = totalSpentNum > totalBudgetNum && totalBudgetNum > 0;

    return (
        <AppLayout title="Perencana Anggaran">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Perencana Anggaran</h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Atur batas pengeluaran bulanan per kategori dan pantau pemakaiannya.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => handleMonthChange(e.target.value)}
                            aria-label="Pilih bulan anggaran"
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm shadow-2xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                        />
                        <button
                            type="button"
                            disabled={availableCategories.length === 0}
                            onClick={openCreateForm}
                            className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {showCreate ? 'Tutup Form' : '+ Tambah Anggaran'}
                        </button>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Total Anggaran</p>
                            <NominalToggleButton />
                        </div>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                            <Nominal value={totalBudget} />
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{budgets.length} kategori dianggarkan</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Terpakai</p>
                        <p
                            className={`mt-2 text-2xl font-semibold tracking-tight ${
                                isOverallOver ? 'text-rose-600' : 'text-slate-900'
                            }`}
                        >
                            <Nominal value={totalSpent} />
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{overallPct}% dari total anggaran</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Sisa Anggaran</p>
                        <p
                            className={`mt-2 text-2xl font-semibold tracking-tight ${
                                Number.parseFloat(totalRemaining) < 0 ? 'text-rose-600' : 'text-emerald-700'
                            }`}
                        >
                            <Nominal value={totalRemaining} />
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Batas harian: <Nominal value={overallDailyAllowance} />
                            /hari ({remainingDays} hari tersisa)
                        </p>
                    </div>
                </div>

                {showCreate && (
                    <form
                        onSubmit={submitCreate}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Buat Anggaran Kategori</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <div>
                                <label htmlFor="budget-category" className="block text-xs font-medium text-slate-700">
                                    Kategori
                                </label>
                                <select
                                    id="budget-category"
                                    value={createForm.data.category_id}
                                    onChange={(e) => createForm.setData('category_id', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    {availableCategories.map((c) => (
                                        <option key={c.id} value={String(c.id)}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                                {createForm.errors.category_id && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.category_id}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="budget-month" className="block text-xs font-medium text-slate-700">
                                    Bulan
                                </label>
                                <input
                                    id="budget-month"
                                    type="month"
                                    required
                                    value={createForm.data.month}
                                    onChange={(e) => createForm.setData('month', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {createForm.errors.month && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.month}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="budget-amount" className="block text-xs font-medium text-slate-700">
                                    Batas Anggaran
                                </label>
                                <RupiahInput
                                    id="budget-amount"
                                    required
                                    value={createForm.data.amount}
                                    onChange={(val) => createForm.setData('amount', val)}
                                    placeholder="500.000"
                                    className="mt-1"
                                />
                                {createForm.errors.amount && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.amount}</p>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowCreate(false)}
                                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={createForm.processing}
                                className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {createForm.processing ? 'Menyimpan...' : 'Simpan Anggaran'}
                            </button>
                        </div>
                    </form>
                )}

                {budgets.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <p className="text-sm text-slate-600">
                            Belum ada anggaran untuk bulan <strong>{selectedMonth}</strong>. Klik{' '}
                            <strong>+ Tambah Anggaran</strong> untuk mulai merencanakan batas pengeluaran.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {budgets.map((budget) => {
                            const amountNum = Number.parseFloat(budget.amount) || 0;
                            const spentNum = Number.parseFloat(budget.spent) || 0;
                            const remainingNum = Number.parseFloat(budget.remaining) || 0;
                            const pct = amountNum > 0 ? Math.round((spentNum / amountNum) * 100) : 0;
                            const barWidth = Math.min(100, pct);
                            const isOver = spentNum > amountNum;
                            const isWarning = !isOver && pct >= 80;

                            const catColor = getColorClass(budget.category?.color);
                            const barClass = isOver ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500';
                            const statusBadge = isOver
                                ? { label: 'Melebihi Batas', cls: 'bg-rose-50 text-rose-700 ring-rose-600/20' }
                                : isWarning
                                  ? { label: 'Hampir Habis', cls: 'bg-amber-50 text-amber-700 ring-amber-600/20' }
                                  : { label: 'Aman', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' };

                            return (
                                <div
                                    key={budget.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <span className={`h-3 w-3 rounded-full ${catColor.dot}`} />
                                            <h3 className="text-sm font-semibold text-slate-900">
                                                {budget.category?.name ?? 'Kategori'}
                                            </h3>
                                        </div>
                                        <span
                                            className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${statusBadge.cls}`}
                                        >
                                            {statusBadge.label} ({pct}%)
                                        </span>
                                    </div>

                                    <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className={`h-full rounded-full transition-all ${barClass}`}
                                            style={{ width: `${barWidth}%` }}
                                        />
                                    </div>

                                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                                        <div>
                                            <span className="text-slate-500">Terpakai</span>
                                            <p className="mt-0.5 font-semibold text-slate-900">
                                                <Nominal value={budget.spent} />
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Batas</span>
                                            <p className="mt-0.5 font-semibold text-slate-900">
                                                <Nominal value={budget.amount} />
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-slate-500">Sisa</span>
                                            <p
                                                className={`mt-0.5 font-semibold ${
                                                    remainingNum < 0 ? 'text-rose-600' : 'text-emerald-700'
                                                }`}
                                            >
                                                <Nominal value={budget.remaining} />
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                                        {budget.daily_allowance !== undefined && (
                                            <span className="text-xs text-slate-500">
                                                Sisa harian:{' '}
                                                <strong className="text-slate-800">
                                                    <Nominal value={budget.daily_allowance} />
                                                </strong>
                                                /hari
                                            </span>
                                        )}
                                        <div className="ml-auto flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(budget)}
                                                className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                            >
                                                Ubah Batas
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(budget)}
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
                )}

                {editingBudget && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitEdit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">
                                Ubah Batas Anggaran — {editingBudget.category?.name ?? 'Kategori'}
                            </h2>

                            <div className="mt-4">
                                <label
                                    htmlFor="edit-budget-amount"
                                    className="block text-xs font-medium text-slate-700"
                                >
                                    Batas Anggaran
                                </label>
                                <RupiahInput
                                    id="edit-budget-amount"
                                    required
                                    autoFocus
                                    value={editForm.data.amount}
                                    onChange={(val) => editForm.setData('amount', val)}
                                    className="mt-1"
                                />
                                {editForm.errors.amount && (
                                    <p className="mt-1 text-xs text-rose-600">{editForm.errors.amount}</p>
                                )}
                            </div>

                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingBudget(null)}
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
