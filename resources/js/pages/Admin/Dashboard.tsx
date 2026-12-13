import { Nominal, NominalToggleButton } from '../../components/Nominal';
import AppLayout from '../../layouts/AppLayout';
import { type Expense, formatDateId, getColorClass, type User } from '../../types/dompetku';

interface AdminDashboardProps {
    users: User[];
    recentExpenses: Expense[];
    totalUsers: number;
    totalAdmins: number;
    totalWallets: number;
    totalBalance: string;
    monthlySpent: string;
    monthlyExpensesCount: number;
    totalExpensesCount: number;
    currentMonth: string;
}

export default function AdminDashboard({
    users,
    recentExpenses,
    totalUsers,
    totalAdmins,
    totalWallets,
    totalBalance,
    monthlySpent,
    monthlyExpensesCount,
    totalExpensesCount,
    currentMonth,
}: AdminDashboardProps) {
    return (
        <AppLayout title="Dashboard Admin">
            <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard Admin</h1>
                            <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-600/20">
                                Admin
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">
                            Ringkasan seluruh pengguna, saldo dompet, dan aktivitas pengeluaran di sistem.
                        </p>
                    </div>
                    <span className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-2xs">
                        Periode: <strong className="text-slate-900">{currentMonth}</strong>
                    </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Total Pengguna</p>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{totalUsers}</p>
                        <p className="mt-1 text-xs text-slate-500">{totalAdmins} akun admin</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Total Saldo Sistem
                            </p>
                            <NominalToggleButton />
                        </div>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-emerald-700">
                            <Nominal value={totalBalance} />
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Dari {totalWallets} dompet terdaftar</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                            Pengeluaran Bulan Ini
                        </p>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-rose-600">
                            <Nominal value={monthlySpent} />
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{monthlyExpensesCount} transaksi bulan ini</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Total Transaksi</p>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                            {totalExpensesCount}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Seluruh catatan pengeluaran</p>
                    </div>
                </div>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="border-b border-slate-100 px-6 py-4">
                        <h2 className="text-base font-semibold text-slate-900">Daftar Pengguna</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs font-medium tracking-wide text-slate-500 uppercase">
                                <tr>
                                    <th className="px-6 py-3">Nama</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Role</th>
                                    <th className="px-6 py-3 text-right">Dompet</th>
                                    <th className="px-6 py-3 text-right">Pengeluaran</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((u) => (
                                    <tr key={u.id} className="hover:bg-slate-50/70">
                                        <td className="px-6 py-3.5 font-medium text-slate-900">{u.name}</td>
                                        <td className="px-6 py-3.5 text-slate-600">{u.email}</td>
                                        <td className="px-6 py-3.5">
                                            {u.role === 'admin' ? (
                                                <span className="rounded-md bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-600/20 ring-inset">
                                                    Admin
                                                </span>
                                            ) : (
                                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                                    User
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-3.5 text-right text-slate-700">
                                            {u.wallets_count ?? 0}
                                        </td>
                                        <td className="px-6 py-3.5 text-right text-slate-700">
                                            {u.expenses_count ?? 0}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="text-base font-semibold text-slate-900">Aktivitas Pengeluaran Terbaru</h2>

                    {recentExpenses.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">Belum ada aktivitas pengeluaran di sistem.</p>
                    ) : (
                        <div className="mt-4 divide-y divide-slate-100">
                            {recentExpenses.map((expense) => {
                                const catColor = getColorClass(expense.category?.color);
                                return (
                                    <div
                                        key={expense.id}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-slate-900">
                                                {expense.title}
                                            </p>
                                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                <span>{formatDateId(expense.spent_at)}</span>
                                                {expense.user && (
                                                    <span className="font-medium text-slate-700">
                                                        {expense.user.name}
                                                    </span>
                                                )}
                                                {expense.wallet && (
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                                        {expense.wallet.name}
                                                    </span>
                                                )}
                                                {expense.category && (
                                                    <span
                                                        className={`rounded-md px-2 py-0.5 font-medium ring-1 ring-inset ${catColor.badge}`}
                                                    >
                                                        {expense.category.name}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <p className="text-sm font-semibold text-rose-600">
                                            <Nominal value={expense.amount} prefix="-" />
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
