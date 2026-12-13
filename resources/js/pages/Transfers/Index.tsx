import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Nominal, NominalToggleButton, useNominalVisibility } from '../../components/Nominal';
import { RupiahInput } from '../../components/RupiahInput';
import AppLayout from '../../layouts/AppLayout';
import { formatDateId, formatRupiah, type Wallet } from '../../types/dompetku';

interface TransferItem {
    id: number;
    from_wallet_id: number;
    to_wallet_id: number;
    amount: string;
    notes: string | null;
    transferred_at: string;
    from_wallet?: Wallet;
    to_wallet?: Wallet;
}

interface TransfersIndexProps {
    transfers: TransferItem[];
    wallets: Wallet[];
    today: string;
}

export default function TransfersIndex({ transfers, wallets, today }: TransfersIndexProps) {
    const { visible } = useNominalVisibility();

    const form = useForm({
        from_wallet_id: wallets[0]?.id ? String(wallets[0].id) : '',
        to_wallet_id: wallets[1]?.id ? String(wallets[1].id) : '',
        amount: '',
        notes: '',
        transferred_at: today,
    });

    function submitTransfer(e: FormEvent) {
        e.preventDefault();
        form.post('/dashboard/transfers', {
            preserveScroll: true,
            onSuccess: () => {
                form.setData({ ...form.data, amount: '', notes: '' });
            },
        });
    }

    return (
        <AppLayout title="Transfer Antar Dompet">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Transfer Antar Dompet</h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Pindahkan saldo antar dompet tanpa memengaruhi catatan pengeluaran.
                        </p>
                    </div>
                    <NominalToggleButton className="border border-slate-200 bg-white" />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <form
                        onSubmit={submitTransfer}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Buat Transfer Baru</h2>

                        {wallets.length < 2 ? (
                            <p className="mt-4 text-sm text-slate-500">
                                Anda membutuhkan minimal 2 dompet untuk melakukan transfer antar dompet.
                            </p>
                        ) : (
                            <div className="mt-4 space-y-3.5">
                                <div>
                                    <label htmlFor="tf-from" className="block text-xs font-medium text-slate-700">
                                        Dari Dompet
                                    </label>
                                    <select
                                        id="tf-from"
                                        value={form.data.from_wallet_id}
                                        onChange={(e) => form.setData('from_wallet_id', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    >
                                        {wallets.map((w) => (
                                            <option key={w.id} value={String(w.id)}>
                                                {w.name} ({visible ? formatRupiah(w.balance) : 'Rp ****'})
                                            </option>
                                        ))}
                                    </select>
                                    {form.errors.from_wallet_id && (
                                        <p className="mt-1 text-xs text-rose-600">{form.errors.from_wallet_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="tf-to" className="block text-xs font-medium text-slate-700">
                                        Ke Dompet
                                    </label>
                                    <select
                                        id="tf-to"
                                        value={form.data.to_wallet_id}
                                        onChange={(e) => form.setData('to_wallet_id', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    >
                                        {wallets.map((w) => (
                                            <option key={w.id} value={String(w.id)}>
                                                {w.name} ({visible ? formatRupiah(w.balance) : 'Rp ****'})
                                            </option>
                                        ))}
                                    </select>
                                    {form.errors.to_wallet_id && (
                                        <p className="mt-1 text-xs text-rose-600">{form.errors.to_wallet_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="tf-amount" className="block text-xs font-medium text-slate-700">
                                        Nominal Transfer
                                    </label>
                                    <RupiahInput
                                        id="tf-amount"
                                        required
                                        value={form.data.amount}
                                        onChange={(val) => form.setData('amount', val)}
                                        placeholder="250.000"
                                        className="mt-1"
                                    />
                                    {form.errors.amount && (
                                        <p className="mt-1 text-xs text-rose-600">{form.errors.amount}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="tf-date" className="block text-xs font-medium text-slate-700">
                                        Tanggal
                                    </label>
                                    <input
                                        id="tf-date"
                                        type="date"
                                        required
                                        value={form.data.transferred_at}
                                        onChange={(e) => form.setData('transferred_at', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="tf-notes" className="block text-xs font-medium text-slate-700">
                                        Catatan (Opsional)
                                    </label>
                                    <input
                                        id="tf-notes"
                                        type="text"
                                        value={form.data.notes}
                                        onChange={(e) => form.setData('notes', e.target.value)}
                                        placeholder="Contoh: Isi saldo e-wallet"
                                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="w-full cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {form.processing ? 'Memproses...' : 'Transfer Sekarang'}
                                </button>
                            </div>
                        )}
                    </form>

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
                        <h2 className="text-base font-semibold text-slate-900">Riwayat Transfer</h2>

                        {transfers.length === 0 ? (
                            <p className="mt-4 text-sm text-slate-500">Belum ada riwayat transfer antar dompet.</p>
                        ) : (
                            <div className="mt-4 divide-y divide-slate-100">
                                {transfers.map((tf) => (
                                    <div
                                        key={tf.id}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900">
                                                {tf.from_wallet?.name ?? 'Dompet'} &rarr;{' '}
                                                {tf.to_wallet?.name ?? 'Dompet'}
                                            </p>
                                            {tf.notes && <p className="mt-0.5 text-xs text-slate-500">{tf.notes}</p>}
                                            <p className="mt-1 text-xs text-slate-500">
                                                {formatDateId(tf.transferred_at)}
                                            </p>
                                        </div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            <Nominal value={tf.amount} />
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
