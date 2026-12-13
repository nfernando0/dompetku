import { useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '../../layouts/AppLayout';
import type { SharedProps } from '../../types/dompetku';

export default function SettingsIndex() {
    const user = usePage<SharedProps>().props.auth?.user;

    const profileForm = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function submitProfile(e: FormEvent) {
        e.preventDefault();
        profileForm.put('/dashboard/settings/profile', { preserveScroll: true });
    }

    function submitPassword(e: FormEvent) {
        e.preventDefault();
        passwordForm.put('/dashboard/settings/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    }

    return (
        <AppLayout title="Pengaturan">
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Pengaturan Akun</h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Perbarui informasi profil dan kata sandi akun Dompetku Anda.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <form
                        onSubmit={submitProfile}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Informasi Profil</h2>
                        <div className="mt-4 space-y-4">
                            <div>
                                <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700">
                                    Nama Lengkap
                                </label>
                                <input
                                    id="prof-name"
                                    type="text"
                                    required
                                    value={profileForm.data.name}
                                    onChange={(e) => profileForm.setData('name', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {profileForm.errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">{profileForm.errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="prof-email" className="block text-xs font-medium text-slate-700">
                                    Email
                                </label>
                                <input
                                    id="prof-email"
                                    type="email"
                                    required
                                    value={profileForm.data.email}
                                    onChange={(e) => profileForm.setData('email', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {profileForm.errors.email && (
                                    <p className="mt-1 text-xs text-rose-600">{profileForm.errors.email}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={profileForm.processing}
                                className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                            >
                                {profileForm.processing ? 'Menyimpan...' : 'Simpan Profil'}
                            </button>
                        </div>
                    </form>

                    <form
                        onSubmit={submitPassword}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Ganti Kata Sandi</h2>
                        <div className="mt-4 space-y-4">
                            <div>
                                <label htmlFor="cur-pass" className="block text-xs font-medium text-slate-700">
                                    Kata Sandi Saat Ini
                                </label>
                                <input
                                    id="cur-pass"
                                    type="password"
                                    required
                                    value={passwordForm.data.current_password}
                                    onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {passwordForm.errors.current_password && (
                                    <p className="mt-1 text-xs text-rose-600">{passwordForm.errors.current_password}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="new-pass" className="block text-xs font-medium text-slate-700">
                                    Kata Sandi Baru
                                </label>
                                <input
                                    id="new-pass"
                                    type="password"
                                    required
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {passwordForm.errors.password && (
                                    <p className="mt-1 text-xs text-rose-600">{passwordForm.errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="conf-pass" className="block text-xs font-medium text-slate-700">
                                    Konfirmasi Kata Sandi Baru
                                </label>
                                <input
                                    id="conf-pass"
                                    type="password"
                                    required
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={passwordForm.processing}
                                className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {passwordForm.processing ? 'Menyimpan...' : 'Perbarui Kata Sandi'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
