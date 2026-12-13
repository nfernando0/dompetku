import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { Nominal, NominalToggleButton, useNominalVisibility } from '../../components/Nominal';
import { RupiahInput } from '../../components/RupiahInput';
import AppLayout from '../../layouts/AppLayout';
import { formatDateId, formatRupiah, type Wallet } from '../../types/dompetku';

interface IncomeItem {
    id: number;
    wallet_id: number;
    source: string;
    title: string;
    notes: string | null;
    amount: string;
    received_at: string;
    wallet?: Wallet;
}

interface IncomesIndexProps {
    incomes: IncomeItem[];
    wallets: Wallet[];
    filters: {
        wallet_id?: number;
        month?: string;
    };
    totalIncome: string;
    today: string;
}

const SOURCE_SUGGESTIONS = ['Gaji', 'Bonus', 'Freelance', 'Usaha', 'Investasi', 'Lainnya'];

export default function IncomesIndex({ incomes, wallets, filters, totalIncome, today }: IncomesIndexProps) {
    const { visible } = useNominalVisibility();
    const [showCreate, setShowCreate] = useState(false);
    const [walletId, setWalletId] = useState(filters.wallet_id ? String(filters.wallet_id) : '');
    const [month, setMonth] = useState(filters.month ?? '');

    const createForm = useForm({
        wallet_id: wallets[0]?.id ? String(wallets[0].id) : '',
        source: 'Gaji',
        title: '',
        notes: '',
        amount: '',
        received_at: today,
    });

    function applyFilters(e: FormEvent) {
        e.preventDefault();
        router.get(
            '/dashboard/incomes',
            {
                wallet_id: walletId || undefined,
                month: month || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    }

    function resetFilters() {
        setWalletId('');
        setMonth('');
        router.get('/dashboard/incomes', {}, { preserveState: true, preserveScroll: true });
    }

    function submitCreate(e: FormEvent) {
        e.preventDefault();
        createForm.post('/dashboard/incomes', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.setData({ ...createForm.data, title: '', notes: '', amount: '' });
                setShowCreate(false);
            },
        });
    }

    function handleDelete(income: IncomeItem) {
        if (window.confirm(`Hapus pemasukan "${income.title}"? Saldo dompet akan dikurangi kembali.`)) {
            router.delete(`/dashboard/incomes/${income.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout title="Pemasukan">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Catatan Pemasukan</h1>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                            Total pemasukan:{' '}
                            <strong className="font-semibold text-emerald-700">
                                <Nominal value={totalIncome} />
                            </strong>{' '}
                            ({incomes.length} transaksi)
                            <NominalToggleButton />
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={wallets.length === 0}
                        onClick={() => setShowCreate((prev) => !prev)}
                        className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {showCreate ? 'Tutup Form' : '+ Catat Pemasukan'}
                    </button>
                </div>

                {showCreate && (
                    <form
                        onSubmit={submitCreate}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Catat Pemasukan Baru</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label htmlFor="inc-title" className="block text-xs font-medium text-slate-700">
                                    Judul Pemasukan
                                </label>
                                <input
                                    id="inc-title"
                                    type="text"
                                    required
                                    value={createForm.data.title}
                                    onChange={(e) => createForm.setData('title', e.target.value)}
                                    placeholder="Contoh: Gaji Desember"
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {createForm.errors.title && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.title}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="inc-source" className="block text-xs font-medium text-slate-700">
                                    Sumber
                                </label>
                                <select
                                    id="inc-source"
                                    value={createForm.data.source}
                                    onChange={(e) => createForm.setData('source', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    {SOURCE_SUGGESTIONS.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="inc-amount" className="block text-xs font-medium text-slate-700">
                                    Nominal
                                </label>
                                <RupiahInput
                                    id="inc-amount"
                                    required
                                    value={createForm.data.amount}
                                    onChange={(val) => createForm.setData('amount', val)}
                                    placeholder="5.000.000"
                                    className="mt-1"
                                />
                                {createForm.errors.amount && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.amount}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="inc-wallet" className="block text-xs font-medium text-slate-700">
                                    Masuk ke Dompet
                                </label>
                                <select
                                    id="inc-wallet"
                                    value={createForm.data.wallet_id}
                                    onChange={(e) => createForm.setData('wallet_id', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    {wallets.map((w) => (
                                        <option key={w.id} value={String(w.id)}>
                                            {w.name} ({visible ? formatRupiah(w.balance) : 'Rp ****'})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="inc-date" className="block text-xs font-medium text-slate-700">
                                    Tanggal Diterima
                                </label>
                                <input
                                    id="inc-date"
                                    type="date"
                                    required
                                    value={createForm.data.received_at}
                                    onChange={(e) => createForm.setData('received_at', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label htmlFor="inc-notes" className="block text-xs font-medium text-slate-700">
                                    Catatan (Opsional)
                                </label>
                                <input
                                    id="inc-notes"
                                    type="text"
                                    value={createForm.data.notes}
                                    onChange={(e) => createForm.setData('notes', e.target.value)}
                                    placeholder="Keterangan tambahan"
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
                                {createForm.processing ? 'Menyimpan...' : 'Simpan Pemasukan'}
                            </button>
                        </div>
                    </form>
                )}

                <form
                    onSubmit={applyFilters}
                    className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3"
                >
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

                {incomes.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <p className="text-sm text-slate-600">Belum ada pemasukan yang tercatat.</p>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                        <div className="divide-y divide-slate-100">
                            {incomes.map((inc) => (
                                <div
                                    key={inc.id}
                                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/70"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-semibold text-slate-900">{inc.title}</p>
                                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                                {inc.source}
                                            </span>
                                        </div>
                                        {inc.notes && <p className="mt-1 text-xs text-slate-500">{inc.notes}</p>}
                                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                                            <span>{formatDateId(inc.received_at)}</span>
                                            <span>&bull;</span>
                                            <span className="font-medium text-slate-700">
                                                {inc.wallet?.name ?? 'Dompet'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="text-base font-semibold text-emerald-700">
                                            <Nominal value={inc.amount} prefix="+" />
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(inc)}
                                            className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
