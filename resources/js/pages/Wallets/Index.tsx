import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { Nominal, NominalToggleButton } from '../../components/Nominal';
import { RupiahInput } from '../../components/RupiahInput';
import AppLayout from '../../layouts/AppLayout';
import { type ColorName, getColorClass, type Wallet, WALLET_COLORS } from '../../types/dompetku';

interface WalletsIndexProps {
    wallets: Wallet[];
    totalBalance: string;
}

export default function WalletsIndex({ wallets, totalBalance }: WalletsIndexProps) {
    const [showCreate, setShowCreate] = useState(false);
    const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
    const [topUpWallet, setTopUpWallet] = useState<Wallet | null>(null);

    const createForm = useForm({
        name: '',
        balance: '0',
        color: 'emerald' as ColorName,
    });

    const editForm = useForm({
        name: '',
        balance: '0',
        color: 'emerald' as ColorName,
    });

    const topUpForm = useForm({
        amount: '',
    });

    function submitCreate(e: FormEvent) {
        e.preventDefault();
        createForm.post('/dashboard/wallets', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                setShowCreate(false);
            },
        });
    }

    function openEdit(wallet: Wallet) {
        setEditingWallet(wallet);
        editForm.setData({
            name: wallet.name,
            balance: wallet.balance,
            color: wallet.color,
        });
    }

    function submitEdit(e: FormEvent) {
        e.preventDefault();
        if (!editingWallet) return;
        editForm.put(`/dashboard/wallets/${editingWallet.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingWallet(null);
            },
        });
    }

    function submitTopUp(e: FormEvent) {
        e.preventDefault();
        if (!topUpWallet) return;
        topUpForm.post(`/dashboard/wallets/${topUpWallet.id}/topups`, {
            preserveScroll: true,
            onSuccess: () => {
                topUpForm.reset();
                setTopUpWallet(null);
            },
        });
    }

    function handleDelete(wallet: Wallet) {
        if (
            window.confirm(
                `Hapus dompet "${wallet.name}"? Semua catatan pengeluaran di dompet ini juga akan ikut terhapus.`,
            )
        ) {
            router.delete(`/dashboard/wallets/${wallet.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout title="Dompet">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dompet Saya</h1>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                            Total saldo gabungan:{' '}
                            <strong className="font-semibold text-slate-900">
                                <Nominal value={totalBalance} />
                            </strong>
                            <NominalToggleButton />
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowCreate((prev) => !prev)}
                        className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                    >
                        {showCreate ? 'Tutup Form' : '+ Tambah Dompet'}
                    </button>
                </div>

                {showCreate && (
                    <form
                        onSubmit={submitCreate}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Buat Dompet Baru</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-3">
                            <div>
                                <label htmlFor="create-name" className="block text-xs font-medium text-slate-700">
                                    Nama Dompet
                                </label>
                                <input
                                    id="create-name"
                                    type="text"
                                    required
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="Contoh: BCA, GoPay, Tunai"
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {createForm.errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="create-balance" className="block text-xs font-medium text-slate-700">
                                    Saldo Awal (Rp)
                                </label>
                                <RupiahInput
                                    id="create-balance"
                                    required
                                    value={createForm.data.balance}
                                    onChange={(val) => createForm.setData('balance', val)}
                                    placeholder="0"
                                    className="mt-1"
                                />
                                {createForm.errors.balance && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.balance}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="create-color" className="block text-xs font-medium text-slate-700">
                                    Warna
                                </label>
                                <select
                                    id="create-color"
                                    value={createForm.data.color}
                                    onChange={(e) => createForm.setData('color', e.target.value as ColorName)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    {WALLET_COLORS.map((c) => (
                                        <option key={c.value} value={c.value}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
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
                                {createForm.processing ? 'Menyimpan...' : 'Simpan Dompet'}
                            </button>
                        </div>
                    </form>
                )}

                {wallets.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <p className="text-sm text-slate-600">
                            Belum ada dompet. Tambahkan dompet pertama Anda untuk mulai mencatat pengeluaran.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {wallets.map((wallet) => {
                            const color = getColorClass(wallet.color);
                            return (
                                <div
                                    key={wallet.id}
                                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                                <span className={`h-3 w-3 rounded-full ${color.dot}`} />
                                                {wallet.name}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {wallet.expenses_count ?? 0} transaksi
                                            </span>
                                        </div>
                                        <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                                            <Nominal value={wallet.balance} />
                                        </p>
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setTopUpWallet(wallet)}
                                            className="cursor-pointer rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                                        >
                                            + Tambah Saldo
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openEdit(wallet)}
                                            className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                                        >
                                            Ubah
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(wallet)}
                                            className="ml-auto cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {topUpWallet && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitTopUp} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">
                                Tambah Saldo — {topUpWallet.name}
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Saldo saat ini: <Nominal value={topUpWallet.balance} />
                            </p>

                            <div className="mt-4">
                                <label htmlFor="topup-amount" className="block text-xs font-medium text-slate-700">
                                    Jumlah Top Up (Rp)
                                </label>
                                <RupiahInput
                                    id="topup-amount"
                                    required
                                    autoFocus
                                    value={topUpForm.data.amount}
                                    onChange={(val) => topUpForm.setData('amount', val)}
                                    placeholder="500.000"
                                    className="mt-1"
                                />
                                {topUpForm.errors.amount && (
                                    <p className="mt-1 text-xs text-rose-600">{topUpForm.errors.amount}</p>
                                )}
                            </div>

                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setTopUpWallet(null);
                                        topUpForm.reset();
                                    }}
                                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={topUpForm.processing}
                                    className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {topUpForm.processing ? 'Memproses...' : 'Tambah Saldo'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {editingWallet && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitEdit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">Ubah Dompet</h2>

                            <div className="mt-4 space-y-3.5">
                                <div>
                                    <label htmlFor="edit-name" className="block text-xs font-medium text-slate-700">
                                        Nama Dompet
                                    </label>
                                    <input
                                        id="edit-name"
                                        type="text"
                                        required
                                        value={editForm.data.name}
                                        onChange={(e) => editForm.setData('name', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                    {editForm.errors.name && (
                                        <p className="mt-1 text-xs text-rose-600">{editForm.errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="edit-balance" className="block text-xs font-medium text-slate-700">
                                        Saldo (Rp)
                                    </label>
                                    <RupiahInput
                                        id="edit-balance"
                                        required
                                        value={editForm.data.balance}
                                        onChange={(val) => editForm.setData('balance', val)}
                                        className="mt-1"
                                    />
                                    {editForm.errors.balance && (
                                        <p className="mt-1 text-xs text-rose-600">{editForm.errors.balance}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="edit-color" className="block text-xs font-medium text-slate-700">
                                        Warna
                                    </label>
                                    <select
                                        id="edit-color"
                                        value={editForm.data.color}
                                        onChange={(e) => editForm.setData('color', e.target.value as ColorName)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    >
                                        {WALLET_COLORS.map((c) => (
                                            <option key={c.value} value={c.value}>
                                                {c.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingWallet(null)}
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
