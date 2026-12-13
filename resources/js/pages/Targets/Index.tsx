import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import { Nominal, NominalToggleButton, useNominalVisibility } from '../../components/Nominal';
import { RupiahInput } from '../../components/RupiahInput';
import AppLayout from '../../layouts/AppLayout';
import {
    COLOR_OPTIONS,
    type ColorName,
    CURRENCY_OPTIONS,
    type CurrencyCode,
    formatDateId,
    formatRupiah,
    getColorClass,
    type Wallet,
} from '../../types/dompetku';

interface TargetItem {
    id: number;
    name: string;
    currency: CurrencyCode;
    target_amount: string;
    current_amount: string;
    deadline: string | null;
    color: ColorName;
}

interface TargetsIndexProps {
    targets: TargetItem[];
    wallets: Wallet[];
    rates?: Record<string, string>;
    totalTargetAmount: string;
    totalSavedAmount: string;
    completedCount: number;
}

export default function TargetsIndex({
    targets,
    wallets,
    rates = {},
    totalTargetAmount,
    totalSavedAmount,
    completedCount,
}: TargetsIndexProps) {
    const { visible } = useNominalVisibility();
    const [showCreate, setShowCreate] = useState(false);
    const [editingTarget, setEditingTarget] = useState<TargetItem | null>(null);
    const [depositTarget, setDepositTarget] = useState<TargetItem | null>(null);

    const createForm = useForm({
        name: '',
        currency: 'IDR' as CurrencyCode,
        target_amount: '',
        current_amount: '0',
        deadline: '',
        color: 'emerald' as ColorName,
    });

    const editForm = useForm({
        name: '',
        currency: 'IDR' as CurrencyCode,
        target_amount: '',
        current_amount: '0',
        deadline: '',
        color: 'emerald' as ColorName,
    });

    const depositForm = useForm({
        wallet_id: wallets[0]?.id ? String(wallets[0].id) : '',
        amount: '',
    });

    function submitCreate(e: FormEvent) {
        e.preventDefault();
        createForm.post('/dashboard/targets', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                setShowCreate(false);
            },
        });
    }

    function openEdit(target: TargetItem) {
        setEditingTarget(target);
        editForm.setData({
            name: target.name,
            currency: target.currency ?? 'IDR',
            target_amount: target.target_amount,
            current_amount: target.current_amount,
            deadline: target.deadline ?? '',
            color: target.color,
        });
    }

    function submitEdit(e: FormEvent) {
        e.preventDefault();
        if (!editingTarget) return;
        editForm.put(`/dashboard/targets/${editingTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingTarget(null);
            },
        });
    }

    function openDeposit(target: TargetItem) {
        setDepositTarget(target);
        depositForm.setData({
            wallet_id: wallets[0]?.id ? String(wallets[0].id) : '',
            amount: '',
        });
    }

    function submitDeposit(e: FormEvent) {
        e.preventDefault();
        if (!depositTarget) return;
        depositForm.post(`/dashboard/targets/${depositTarget.id}/deposits`, {
            preserveScroll: true,
            onSuccess: () => {
                depositForm.setData({ ...depositForm.data, amount: '' });
                setDepositTarget(null);
            },
        });
    }

    function handleDelete(target: TargetItem) {
        if (window.confirm(`Hapus target "${target.name}"?`)) {
            router.delete(`/dashboard/targets/${target.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout title="Target">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Target Tabungan</h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Tetapkan tujuan keuangan seperti liburan, gadget, atau dana darurat dan pantau progresnya.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowCreate((prev) => !prev)}
                        className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                    >
                        {showCreate ? 'Tutup Form' : '+ Tambah Target'}
                    </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Total Target</p>
                            <NominalToggleButton />
                        </div>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                            <Nominal value={totalTargetAmount} />
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{targets.length} target aktif</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Sudah Terkumpul</p>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-emerald-700">
                            <Nominal value={totalSavedAmount} />
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Akumulasi seluruh target</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Target Tercapai</p>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                            {completedCount} / {targets.length}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Target sudah 100% terpenuhi</p>
                    </div>
                </div>

                {showCreate && (
                    <form
                        onSubmit={submitCreate}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Buat Target Baru</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label htmlFor="target-name" className="block text-xs font-medium text-slate-700">
                                    Nama Target
                                </label>
                                <input
                                    id="target-name"
                                    type="text"
                                    required
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Jajan di Jepang"
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {createForm.errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="target-currency" className="block text-xs font-medium text-slate-700">
                                    Mata Uang
                                </label>
                                <select
                                    id="target-currency"
                                    value={createForm.data.currency}
                                    onChange={(e) => createForm.setData('currency', e.target.value as CurrencyCode)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    {CURRENCY_OPTIONS.map((cur) => (
                                        <option key={cur.value} value={cur.value}>
                                            {cur.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="target-amount" className="block text-xs font-medium text-slate-700">
                                    Nominal Target ({createForm.data.currency})
                                </label>
                                {createForm.data.currency === 'IDR' ? (
                                    <RupiahInput
                                        id="target-amount"
                                        required
                                        value={createForm.data.target_amount}
                                        onChange={(val) => createForm.setData('target_amount', val)}
                                        placeholder="5.000.000"
                                        className="mt-1"
                                    />
                                ) : (
                                    <input
                                        id="target-amount"
                                        type="number"
                                        min="1"
                                        step="any"
                                        required
                                        value={createForm.data.target_amount}
                                        onChange={(e) => createForm.setData('target_amount', e.target.value)}
                                        placeholder="50000"
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                )}
                                {createForm.errors.target_amount && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.target_amount}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="target-current" className="block text-xs font-medium text-slate-700">
                                    Terkumpul Awal (Opsional)
                                </label>
                                <RupiahInput
                                    id="target-current"
                                    value={createForm.data.current_amount}
                                    onChange={(val) => createForm.setData('current_amount', val || '0')}
                                    placeholder="0"
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <label htmlFor="target-deadline" className="block text-xs font-medium text-slate-700">
                                    Tenggat Waktu (Opsional)
                                </label>
                                <input
                                    id="target-deadline"
                                    type="date"
                                    value={createForm.data.deadline}
                                    onChange={(e) => createForm.setData('deadline', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label htmlFor="target-color" className="block text-xs font-medium text-slate-700">
                                    Warna
                                </label>
                                <select
                                    id="target-color"
                                    value={createForm.data.color}
                                    onChange={(e) => createForm.setData('color', e.target.value as ColorName)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                >
                                    {COLOR_OPTIONS.map((c) => (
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
                                {createForm.processing ? 'Menyimpan...' : 'Simpan Target'}
                            </button>
                        </div>
                    </form>
                )}

                {targets.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <p className="text-sm text-slate-600">
                            Belum ada target tabungan. Contoh: buat target <strong>Jajan di Jepang</strong> sebesar{' '}
                            <strong>Rp 5.000.000</strong>.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {targets.map((target) => {
                            const targetNum = Number.parseFloat(target.target_amount) || 0;
                            const currentNum = Number.parseFloat(target.current_amount) || 0;
                            const remainingNum = Math.max(0, targetNum - currentNum);
                            const pct = targetNum > 0 ? Math.min(100, Math.round((currentNum / targetNum) * 100)) : 0;
                            const isCompleted = currentNum >= targetNum && targetNum > 0;
                            const color = getColorClass(target.color);

                            return (
                                <div
                                    key={target.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="flex items-center gap-2.5">
                                                <span className={`h-3 w-3 rounded-full ${color.dot}`} />
                                                <h3 className="text-base font-semibold text-slate-900">
                                                    {target.name}
                                                </h3>
                                            </div>
                                            {target.deadline && (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Tenggat: {formatDateId(target.deadline)}
                                                </p>
                                            )}
                                        </div>
                                        <span
                                            className={`rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                                                isCompleted
                                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                                    : 'bg-slate-100 text-slate-700 ring-slate-600/10'
                                            }`}
                                        >
                                            {isCompleted ? 'Tercapai!' : `${pct}%`}
                                        </span>
                                    </div>

                                    <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                isCompleted ? 'bg-emerald-500' : color.bar
                                            }`}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>

                                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                                        <div>
                                            <span className="text-slate-500">Terkumpul</span>
                                            <p className="mt-0.5 font-semibold text-emerald-700">
                                                <Nominal value={target.current_amount} currency={target.currency} />
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">Target</span>
                                            <p className="mt-0.5 font-semibold text-slate-900">
                                                <Nominal value={target.target_amount} currency={target.currency} />
                                            </p>
                                            {target.currency && target.currency !== 'IDR' && rates[target.currency] && (
                                                <p className="text-[11px] text-slate-400">
                                                    &approx;{' '}
                                                    <Nominal
                                                        value={
                                                            targetNum * (Number.parseFloat(rates[target.currency]) || 1)
                                                        }
                                                    />
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <span className="text-slate-500">Kurang</span>
                                            <p className="mt-0.5 font-semibold text-slate-700">
                                                <Nominal value={remainingNum} currency={target.currency} />
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                                        <button
                                            type="button"
                                            onClick={() => openDeposit(target)}
                                            className="cursor-pointer rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                        >
                                            + Nabung
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openEdit(target)}
                                            className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            Ubah
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(target)}
                                            className="ml-auto cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {depositTarget && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitDeposit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">Nabung ke {depositTarget.name}</h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Terkumpul saat ini:{' '}
                                <Nominal value={depositTarget.current_amount} currency={depositTarget.currency} /> dari{' '}
                                <Nominal value={depositTarget.target_amount} currency={depositTarget.currency} />
                            </p>

                            <div className="mt-4 space-y-3.5">
                                <div>
                                    <label
                                        htmlFor="deposit-amount"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Jumlah Tabungan ({depositTarget.currency ?? 'IDR'})
                                    </label>
                                    {!depositTarget.currency || depositTarget.currency === 'IDR' ? (
                                        <RupiahInput
                                            id="deposit-amount"
                                            required
                                            autoFocus
                                            value={depositForm.data.amount}
                                            onChange={(val) => depositForm.setData('amount', val)}
                                            placeholder="500.000"
                                            className="mt-1"
                                        />
                                    ) : (
                                        <input
                                            id="deposit-amount"
                                            type="number"
                                            min="1"
                                            step="any"
                                            required
                                            autoFocus
                                            value={depositForm.data.amount}
                                            onChange={(e) => depositForm.setData('amount', e.target.value)}
                                            placeholder="1000"
                                            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        />
                                    )}
                                    {depositTarget.currency &&
                                        depositTarget.currency !== 'IDR' &&
                                        depositForm.data.amount &&
                                        rates[depositTarget.currency] && (
                                            <p className="mt-1 text-xs text-slate-500">
                                                Konversi ke Rupiah: &approx;{' '}
                                                <strong>
                                                    <Nominal
                                                        value={
                                                            (Number.parseFloat(depositForm.data.amount) || 0) *
                                                            (Number.parseFloat(rates[depositTarget.currency]) || 1)
                                                        }
                                                    />
                                                </strong>
                                            </p>
                                        )}
                                    {depositForm.errors.amount && (
                                        <p className="mt-1 text-xs text-rose-600">{depositForm.errors.amount}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="deposit-wallet"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Ambil dari Dompet (Opsional)
                                    </label>
                                    <select
                                        id="deposit-wallet"
                                        value={depositForm.data.wallet_id}
                                        onChange={(e) => depositForm.setData('wallet_id', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    >
                                        <option value="">Catat manual (tanpa potong saldo dompet)</option>
                                        {wallets.map((w) => (
                                            <option key={w.id} value={String(w.id)}>
                                                {w.name} ({visible ? formatRupiah(w.balance) : 'Rp ****'})
                                            </option>
                                        ))}
                                    </select>
                                    {depositForm.errors.wallet_id && (
                                        <p className="mt-1 text-xs text-rose-600">{depositForm.errors.wallet_id}</p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setDepositTarget(null)}
                                    className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={depositForm.processing}
                                    className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {depositForm.processing ? 'Menyimpan...' : 'Simpan Tabungan'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {editingTarget && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitEdit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">Ubah Target</h2>

                            <div className="mt-4 space-y-3.5">
                                <div>
                                    <label
                                        htmlFor="edit-target-name"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Nama Target
                                    </label>
                                    <input
                                        id="edit-target-name"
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
                                    <label
                                        htmlFor="edit-target-amount"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Nominal Target
                                    </label>
                                    <RupiahInput
                                        id="edit-target-amount"
                                        required
                                        value={editForm.data.target_amount}
                                        onChange={(val) => editForm.setData('target_amount', val)}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-target-current"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Terkumpul Saat Ini
                                    </label>
                                    <RupiahInput
                                        id="edit-target-current"
                                        value={editForm.data.current_amount}
                                        onChange={(val) => editForm.setData('current_amount', val || '0')}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-target-deadline"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Tenggat Waktu (Opsional)
                                    </label>
                                    <input
                                        id="edit-target-deadline"
                                        type="date"
                                        value={editForm.data.deadline}
                                        onChange={(e) => editForm.setData('deadline', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="edit-target-color"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Warna
                                    </label>
                                    <select
                                        id="edit-target-color"
                                        value={editForm.data.color}
                                        onChange={(e) => editForm.setData('color', e.target.value as ColorName)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    >
                                        {COLOR_OPTIONS.map((c) => (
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
                                    onClick={() => setEditingTarget(null)}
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
