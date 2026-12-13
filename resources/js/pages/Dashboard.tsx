import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Nominal, NominalToggleButton } from '../components/Nominal';
import { RupiahInput } from '../components/RupiahInput';
import AppLayout from '../layouts/AppLayout';
import {
    type Category,
    type CategorySummary,
    type Expense,
    formatDateId,
    getColorClass,
    type SharedProps,
    type Wallet,
} from '../types/dompetku';

interface TargetSummary {
    id: number;
    name: string;
    target_amount: string;
    current_amount: string;
    color: string;
}

interface MonthlyTrendPoint {
    month: string;
    label: string;
    income: string;
    expense: string;
}

interface BudgetAlert {
    category_id: number;
    category_name: string;
    color: string;
    budget_amount: string;
    spent_amount: string;
    percentage: number;
    is_over: boolean;
}

interface DailyAnalysis {
    daily_allowance: string;
    daily_actual_average: string;
    today_spent: string;
    remaining_days: number;
    days_elapsed: number;
    based_on: 'budget' | 'balance';
    is_over_daily_pace: boolean;
}

interface DashboardProps {
    wallets: Wallet[];
    categories: Category[];
    recentExpenses: Expense[];
    totalBalance: string;
    monthlySpent: string;
    monthlyIncome?: string;
    monthlyCount: number;
    categoryBreakdown: CategorySummary[];
    monthlyTrend?: MonthlyTrendPoint[];
    budgetAlerts?: BudgetAlert[];
    dailyAnalysis?: DailyAnalysis;
    totalBudget?: string;
    budgetedSpent?: string;
    budgetCount?: number;
    targets?: TargetSummary[];
    totalTargetCount?: number;
    completedTargets?: number;
    totalTargetSaved?: string;
    today: string;
    currentMonth: string;
}

export default function Dashboard({
    wallets,
    categories,
    recentExpenses,
    totalBalance,
    monthlySpent,
    monthlyIncome = '0',
    monthlyCount,
    categoryBreakdown,
    monthlyTrend = [],
    budgetAlerts = [],
    dailyAnalysis,
    totalBudget = '0',
    budgetedSpent = '0',
    budgetCount = 0,
    targets = [],
    totalTargetCount = 0,
    completedTargets = 0,
    totalTargetSaved = '0',
    today,
    currentMonth,
}: DashboardProps) {
    const user = usePage<SharedProps>().props.auth?.user;

    const quickForm = useForm({
        wallet_id: wallets[0]?.id ? String(wallets[0].id) : '',
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        title: '',
        amount: '',
        spent_at: today,
        notes: '',
    });

    const monthlySpentNum = Number.parseFloat(monthlySpent) || 0;
    const totalBudgetNum = Number.parseFloat(totalBudget) || 0;
    const budgetedSpentNum = Number.parseFloat(budgetedSpent) || 0;
    const budgetPct = totalBudgetNum > 0 ? Math.min(100, Math.round((budgetedSpentNum / totalBudgetNum) * 100)) : 0;
    const maxTrendValue = Math.max(
        1,
        ...monthlyTrend.flatMap((pt) => [Number.parseFloat(pt.income) || 0, Number.parseFloat(pt.expense) || 0]),
    );

    function handleQuickSubmit(e: FormEvent) {
        e.preventDefault();
        quickForm.post('/dashboard/expenses', {
            preserveScroll: true,
            onSuccess: () => {
                quickForm.setData({
                    ...quickForm.data,
                    title: '',
                    amount: '',
                    notes: '',
                });
            },
        });
    }

    return (
        <AppLayout title="Dashboard">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            Selamat datang, {user?.name ?? 'Pengguna'}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Ringkasan dompet, pengeluaran, anggaran, dan target tabungan Anda untuk periode{' '}
                            <span className="font-medium text-slate-700">{currentMonth}</span>.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/dashboard/budgets"
                            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50"
                        >
                            Atur Budget
                        </Link>
                        <Link
                            href="/dashboard/targets"
                            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50"
                        >
                            Lihat Target
                        </Link>
                    </div>
                </div>

                {budgetAlerts.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800/60 dark:bg-amber-950/40">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                                Peringatan Anggaran Bulan Ini
                            </p>
                            <Link
                                href="/dashboard/budgets"
                                className="text-xs font-medium text-amber-800 underline dark:text-amber-300"
                            >
                                Kelola Budget &rarr;
                            </Link>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {budgetAlerts.map((alert) => (
                                <span
                                    key={alert.category_id}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
                                        alert.is_over
                                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200'
                                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                                    }`}
                                >
                                    <span>{alert.category_name}:</span>
                                    <strong>{alert.percentage}%</strong>
                                    <span>
                                        (<Nominal value={alert.spent_amount} /> /{' '}
                                        <Nominal value={alert.budget_amount} />)
                                    </span>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Total Saldo</span>
                            <NominalToggleButton />
                        </div>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                            <Nominal value={totalBalance} />
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                            Tersebar di <span className="font-medium text-slate-700">{wallets.length}</span> dompet
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Arus Kas Bulan Ini</span>
                            <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
                                {monthlyCount}x keluar
                            </span>
                        </div>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-rose-600">
                            <Nominal value={monthlySpent} />
                        </p>
                        <p className="mt-2 text-xs text-emerald-700">
                            Masuk: <Nominal value={monthlyIncome} />
                        </p>
                    </div>

                    <Link
                        href="/dashboard/budgets"
                        className="group rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-slate-300"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Budget Bulan Ini</span>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                {budgetPct}%
                            </span>
                        </div>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                            <Nominal value={totalBudget} />
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                            {budgetCount > 0 ? (
                                <>
                                    Terpakai <Nominal value={budgetedSpent} />
                                </>
                            ) : (
                                'Belum ada anggaran bulan ini'
                            )}
                        </p>
                    </Link>

                    <Link
                        href="/dashboard/targets"
                        className="group rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-slate-300"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Target Tabungan</span>
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                {completedTargets}/{totalTargetCount}
                            </span>
                        </div>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-emerald-700">
                            <Nominal value={totalTargetSaved} />
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                            {totalTargetCount > 0 ? 'Total dana terkumpul' : 'Belum ada target aktif'}
                        </p>
                    </Link>
                </div>

                {dailyAnalysis && (
                    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                            <div>
                                <h2 className="text-sm font-semibold text-slate-900">Analisa Pengeluaran Harian</h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Dihitung dari{' '}
                                    {dailyAnalysis.based_on === 'budget'
                                        ? 'sisa Budget Planner bulan ini'
                                        : 'total saldo dompet Anda'}{' '}
                                    untuk <strong>{dailyAnalysis.remaining_days} hari</strong> tersisa bulan ini.
                                </p>
                            </div>
                            <span
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                                    dailyAnalysis.is_over_daily_pace
                                        ? 'bg-rose-50 text-rose-700'
                                        : 'bg-emerald-50 text-emerald-700'
                                }`}
                            >
                                {dailyAnalysis.is_over_daily_pace
                                    ? 'Hari ini melebihi batas harian'
                                    : 'Masih dalam batas aman'}
                            </span>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <div className="rounded-lg bg-slate-50 p-3.5">
                                <p className="text-xs text-slate-500">Batas Aman / Hari</p>
                                <p className="mt-1 text-xl font-semibold text-emerald-700">
                                    <Nominal value={dailyAnalysis.daily_allowance} />
                                    <span className="text-xs font-normal text-slate-500"> /hari</span>
                                </p>
                            </div>

                            <div className="rounded-lg bg-slate-50 p-3.5">
                                <p className="text-xs text-slate-500">Pengeluaran Hari Ini</p>
                                <p
                                    className={`mt-1 text-xl font-semibold ${
                                        dailyAnalysis.is_over_daily_pace ? 'text-rose-600' : 'text-slate-900'
                                    }`}
                                >
                                    <Nominal value={dailyAnalysis.today_spent} />
                                </p>
                            </div>

                            <div className="rounded-lg bg-slate-50 p-3.5">
                                <p className="text-xs text-slate-500">
                                    Rata-rata Aktual ({dailyAnalysis.days_elapsed} hari)
                                </p>
                                <p className="mt-1 text-xl font-semibold text-slate-900">
                                    <Nominal value={dailyAnalysis.daily_actual_average} />
                                    <span className="text-xs font-normal text-slate-500"> /hari</span>
                                </p>
                            </div>
                        </div>
                    </section>
                )}

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        {monthlyTrend.length > 0 && (
                            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Tren 6 Bulan (Pemasukan vs Pengeluaran)
                                    </h2>
                                    <div className="flex items-center gap-3 text-xs text-slate-500">
                                        <span className="flex items-center gap-1.5">
                                            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                                            Masuk
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
                                            Keluar
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-4 grid grid-cols-6 items-end gap-3 pt-2">
                                    {monthlyTrend.map((pt) => {
                                        const incVal = Number.parseFloat(pt.income) || 0;
                                        const expVal = Number.parseFloat(pt.expense) || 0;
                                        const incH =
                                            incVal > 0 ? Math.max(8, Math.round((incVal / maxTrendValue) * 100)) : 2;
                                        const expH =
                                            expVal > 0 ? Math.max(8, Math.round((expVal / maxTrendValue) * 100)) : 2;
                                        return (
                                            <div key={pt.month} className="flex flex-col items-center gap-2">
                                                <div className="flex h-28 w-full items-end justify-center gap-1.5">
                                                    <div
                                                        className="w-3 rounded-t-sm bg-emerald-500 transition-all"
                                                        style={{ height: `${incH}%` }}
                                                        title={`Masuk: ${pt.income}`}
                                                    />
                                                    <div
                                                        className="w-3 rounded-t-sm bg-rose-500 transition-all"
                                                        style={{ height: `${expH}%` }}
                                                        title={`Keluar: ${pt.expense}`}
                                                    />
                                                </div>
                                                <span className="text-[11px] font-medium text-slate-500">
                                                    {pt.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}

                        <section className="rounded-xl border border-slate-200 bg-white shadow-2xs">
                            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                                <h2 className="text-sm font-semibold text-slate-900">
                                    Pengeluaran per Kategori ({currentMonth})
                                </h2>
                                <Link
                                    href="/dashboard/categories"
                                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                                >
                                    Kelola kategori &rarr;
                                </Link>
                            </div>

                            <div className="p-5">
                                {categoryBreakdown.length === 0 ? (
                                    <p className="text-sm text-slate-500">Belum ada pengeluaran tercatat bulan ini.</p>
                                ) : (
                                    <div className="space-y-3.5">
                                        {categoryBreakdown.map((item) => {
                                            const totalNum = Number.parseFloat(item.total) || 0;
                                            const pct =
                                                monthlySpentNum > 0
                                                    ? Math.min(100, Math.round((totalNum / monthlySpentNum) * 100))
                                                    : 0;
                                            const color = getColorClass(item.color);
                                            return (
                                                <div key={item.id}>
                                                    <div className="flex items-center justify-between text-xs sm:text-sm">
                                                        <span className="flex items-center gap-2 font-medium text-slate-700">
                                                            <span className={`h-2.5 w-2.5 rounded-full ${color.dot}`} />
                                                            {item.name}
                                                            <span className="text-xs font-normal text-slate-400">
                                                                ({item.count}x)
                                                            </span>
                                                        </span>
                                                        <span className="font-semibold text-slate-900">
                                                            <Nominal value={item.total} />{' '}
                                                            <span className="text-xs font-normal text-slate-500">
                                                                ({pct}%)
                                                            </span>
                                                        </span>
                                                    </div>
                                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                                        <div
                                                            className={`h-full rounded-full ${color.bar}`}
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </section>

                        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
                            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                                <h2 className="text-sm font-semibold text-slate-900">Pengeluaran Terbaru</h2>
                                <Link
                                    href="/dashboard/expenses"
                                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                                >
                                    Lihat semua &rarr;
                                </Link>
                            </div>

                            {recentExpenses.length === 0 ? (
                                <div className="p-5 text-sm text-slate-500">
                                    Belum ada pengeluaran. Gunakan formulir di samping untuk mencatat transaksi pertama.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                                            <tr>
                                                <th className="px-5 py-3">Keterangan</th>
                                                <th className="px-4 py-3">Kategori</th>
                                                <th className="px-4 py-3">Dompet</th>
                                                <th className="px-4 py-3">Tanggal</th>
                                                <th className="px-5 py-3 text-right">Nominal</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {recentExpenses.map((expense) => {
                                                const catColor = getColorClass(expense.category?.color);
                                                return (
                                                    <tr key={expense.id} className="hover:bg-slate-50/70">
                                                        <td className="px-5 py-3 font-medium text-slate-900">
                                                            {expense.title}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            {expense.category ? (
                                                                <span
                                                                    className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${catColor.badge}`}
                                                                >
                                                                    {expense.category.name}
                                                                </span>
                                                            ) : (
                                                                <span className="text-xs text-slate-400">-</span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3 text-xs text-slate-600">
                                                            {expense.wallet?.name ?? '-'}
                                                        </td>
                                                        <td className="px-4 py-3 text-xs text-slate-500">
                                                            {formatDateId(expense.spent_at)}
                                                        </td>
                                                        <td className="px-5 py-3 text-right font-semibold text-rose-600">
                                                            <Nominal value={expense.amount} prefix="-" />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="space-y-6 lg:col-span-1">
                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                            <h2 className="text-sm font-semibold text-slate-900">Catat Pengeluaran Cepat</h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Saldo dompet otomatis berkurang saat disimpan.
                            </p>

                            {wallets.length === 0 ? (
                                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                                    <p className="text-xs text-slate-600">Anda belum memiliki dompet.</p>
                                    <Link
                                        href="/dashboard/wallets"
                                        className="mt-2.5 inline-block rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                                    >
                                        Buat Dompet
                                    </Link>
                                </div>
                            ) : (
                                <form onSubmit={handleQuickSubmit} className="mt-4 space-y-3">
                                    <div>
                                        <label
                                            htmlFor="quick-title"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Keperluan / Judul
                                        </label>
                                        <input
                                            id="quick-title"
                                            type="text"
                                            required
                                            value={quickForm.data.title}
                                            onChange={(e) => quickForm.setData('title', e.target.value)}
                                            placeholder="Contoh: Makan siang, Kopi"
                                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        />
                                        {quickForm.errors.title && (
                                            <p className="mt-1 text-xs text-rose-600">{quickForm.errors.title}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="quick-amount"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Nominal
                                        </label>
                                        <RupiahInput
                                            id="quick-amount"
                                            required
                                            value={quickForm.data.amount}
                                            onChange={(val) => quickForm.setData('amount', val)}
                                            placeholder="25.000"
                                            className="mt-1"
                                        />
                                        {quickForm.errors.amount && (
                                            <p className="mt-1 text-xs text-rose-600">{quickForm.errors.amount}</p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <label
                                                htmlFor="quick-wallet"
                                                className="block text-xs font-medium text-slate-700"
                                            >
                                                Dompet
                                            </label>
                                            <select
                                                id="quick-wallet"
                                                value={quickForm.data.wallet_id}
                                                onChange={(e) => quickForm.setData('wallet_id', e.target.value)}
                                                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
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
                                                htmlFor="quick-category"
                                                className="block text-xs font-medium text-slate-700"
                                            >
                                                Kategori
                                            </label>
                                            <select
                                                id="quick-category"
                                                value={quickForm.data.category_id}
                                                onChange={(e) => quickForm.setData('category_id', e.target.value)}
                                                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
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
                                            htmlFor="quick-date"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Tanggal
                                        </label>
                                        <input
                                            id="quick-date"
                                            type="date"
                                            required
                                            value={quickForm.data.spent_at}
                                            onChange={(e) => quickForm.setData('spent_at', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={quickForm.processing}
                                        className="w-full cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                                    >
                                        {quickForm.processing ? 'Menyimpan...' : 'Simpan Pengeluaran'}
                                    </button>
                                </form>
                            )}
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-slate-900">Dompet Saya</h2>
                                <Link
                                    href="/dashboard/wallets"
                                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                                >
                                    Atur &rarr;
                                </Link>
                            </div>
                            {wallets.length === 0 ? (
                                <p className="mt-3 text-xs text-slate-500">Belum ada dompet.</p>
                            ) : (
                                <div className="mt-3 divide-y divide-slate-100">
                                    {wallets.map((wallet) => {
                                        const color = getColorClass(wallet.color);
                                        return (
                                            <div key={wallet.id} className="flex items-center justify-between py-2.5">
                                                <span className="flex items-center gap-2 text-xs font-medium text-slate-700">
                                                    <span className={`h-2 w-2 rounded-full ${color.dot}`} />
                                                    {wallet.name}
                                                </span>
                                                <span className="text-xs font-semibold text-slate-900">
                                                    <Nominal value={wallet.balance} />
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-slate-900">Target Tabungan</h2>
                                <Link
                                    href="/dashboard/targets"
                                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                                >
                                    Semua &rarr;
                                </Link>
                            </div>
                            {targets.length === 0 ? (
                                <p className="mt-3 text-xs text-slate-500">Belum ada target tabungan.</p>
                            ) : (
                                <div className="mt-3 space-y-3">
                                    {targets.map((t) => {
                                        const targetNum = Number.parseFloat(t.target_amount) || 0;
                                        const currentNum = Number.parseFloat(t.current_amount) || 0;
                                        const pct =
                                            targetNum > 0
                                                ? Math.min(100, Math.round((currentNum / targetNum) * 100))
                                                : 0;
                                        const color = getColorClass(t.color);
                                        return (
                                            <div key={t.id}>
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-medium text-slate-700">{t.name}</span>
                                                    <span className="font-semibold text-slate-900">{pct}%</span>
                                                </div>
                                                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                    <div
                                                        className={`h-full rounded-full ${color.bar}`}
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
