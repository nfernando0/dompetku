import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { Nominal, NominalToggleButton } from '../../components/Nominal';
import { RupiahInput } from '../../components/RupiahInput';
import AppLayout from '../../layouts/AppLayout';
import { type Category, formatDateId, getColorClass, type Wallet } from '../../types/dompetku';

interface RecurringItem {
    id: number;
    wallet_id: number;
    category_id: number | null;
    title: string;
    amount: string;
    frequency: 'monthly' | 'weekly';
    next_run_at: string;
    is_active: boolean;
    wallet?: Wallet;
    category?: Category | null;
}

interface RecurringIndexProps {
    items: RecurringItem[];
    wallets: Wallet[];
    categories: Category[];
    today: string;
}

export default function RecurringIndex({ items, wallets, categories, today }: RecurringIndexProps) {
    const [showCreate, setShowCreate] = useState(false);

    const createForm = useForm({
        wallet_id: wallets[0]?.id ? String(wallets[0].id) : '',
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        title: '',
        amount: '',
        frequency: 'monthly' as 'monthly' | 'weekly',
        next_run_at: today,
        is_active: true,
    });

    function submitCreate(e: FormEvent) {
        e.preventDefault();
        createForm.post('/dashboard/recurring', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.setData({ ...createForm.data, title: '', amount: '' });
                setShowCreate(false);
            },
        });
    }

    function toggleActive(item: RecurringItem) {
        router.put(
            `/dashboard/recurring/${item.id}`,
            {
                wallet_id: item.wallet_id,
                category_id: item.category_id,
                title: item.title,
                amount: item.amount,
                frequency: item.frequency,
                next_run_at: item.next_run_at,
                is_active: !item.is_active,
            },
            { preserveScroll: true },
        );
    }

    function handleDelete(item: RecurringItem) {
        if (window.confirm(`Hapus tagihan rutin "${item.title}"?`)) {
            router.delete(`/dashboard/recurring/${item.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout title="Tagihan Rutin">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Pengeluaran Rutin</h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Jadwalkan tagihan bulanan atau mingguan agar otomatis tercatat saat jatuh tempo.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <NominalToggleButton className="border border-slate-200 bg-white" />
                        <button
                            type="button"
                            disabled={wallets.length === 0}
                            onClick={() => setShowCreate((prev) => !prev)}
                            className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                            {showCreate ? 'Tutup Form' : '+ Tambah Tagihan Rutin'}
                        </button>
                    </div>
                </div>

                {showCreate && (
                    <form
                        onSubmit={submitCreate}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Buat Tagihan Rutin</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label htmlFor="rec-title" className="block text-xs font-medium text-slate-700">
                                    Nama Tagihan
                                </label>
                                <input
                                    id="rec-title"
                                    type="text"
                                    required
                                    value={createForm.data.title}
                                    onChange={(e) => createForm.setData('title', e.target.value)}
                                    placeholder="Contoh: Internet IndiHome, Kos"
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label htmlFor="rec-amount" className="block text-xs font-medium text-slate-700">
                                    Nominal
                                </label>
                                <RupiahInput
                                    id="rec-amount"
                                    required
                                    value={createForm.data.amount}
                                    onChange={(val) => createForm.setData('amount', val)}
                                    placeholder="350.000"
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <label htmlFor="rec-freq" className="block text-xs font-medium text-slate-700">
                                    Frekuensi
                                </label>
                                <select
                                    id="rec-freq"
                                    value={createForm.data.frequency}
                                    onChange={(e) =>
                                        createForm.setData('frequency', e.target.value as 'monthly' | 'weekly')
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    <option value="monthly">Bulanan</option>
                                    <option value="weekly">Mingguan</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="rec-wallet" className="block text-xs font-medium text-slate-700">
                                    Dompet
                                </label>
                                <select
                                    id="rec-wallet"
                                    value={createForm.data.wallet_id}
                                    onChange={(e) => createForm.setData('wallet_id', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    {wallets.map((w) => (
                                        <option key={w.id} value={String(w.id)}>
                                            {w.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="rec-cat" className="block text-xs font-medium text-slate-700">
                                    Kategori
                                </label>
                                <select
                                    id="rec-cat"
                                    value={createForm.data.category_id}
                                    onChange={(e) => createForm.setData('category_id', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    <option value="">Tanpa Kategori</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={String(c.id)}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="rec-date" className="block text-xs font-medium text-slate-700">
                                    Jadwal Berikutnya
                                </label>
                                <input
                                    id="rec-date"
                                    type="date"
                                    required
                                    value={createForm.data.next_run_at}
                                    onChange={(e) => createForm.setData('next_run_at', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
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
                                {createForm.processing ? 'Menyimpan...' : 'Simpan Tagihan'}
                            </button>
                        </div>
                    </form>
                )}

                {items.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <p className="text-sm text-slate-600">Belum ada pengeluaran rutin yang dijadwalkan.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {items.map((item) => {
                            const catColor = getColorClass(item.category?.color);
                            return (
                                <div
                                    key={item.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                                                <span
                                                    className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                                                        item.is_active
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {item.is_active ? 'Aktif' : 'Dijeda'}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {item.frequency === 'weekly' ? 'Mingguan' : 'Bulanan'} &bull;
                                                Berikutnya:{' '}
                                                <strong className="text-slate-700">
                                                    {formatDateId(item.next_run_at)}
                                                </strong>
                                            </p>
                                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                                                {item.wallet && (
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                                        {item.wallet.name}
                                                    </span>
                                                )}
                                                {item.category && (
                                                    <span
                                                        className={`rounded-md px-2 py-0.5 font-medium ring-1 ring-inset ${catColor.badge}`}
                                                    >
                                                        {item.category.name}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <p className="text-base font-semibold text-rose-600">
                                            <Nominal value={item.amount} />
                                        </p>
                                    </div>

                                    <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                                        <button
                                            type="button"
                                            onClick={() => toggleActive(item)}
                                            className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            {item.is_active ? 'Jeda' : 'Aktifkan'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item)}
                                            className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
