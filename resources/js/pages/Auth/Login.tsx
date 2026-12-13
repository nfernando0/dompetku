import { Form, Head, Link } from '@inertiajs/react';

export default function Login() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
            <Head title="Masuk — Dompetku" />

            <div className="w-full max-w-md">
                <div className="mb-8 text-center">
                    <Link href="/" className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-base font-bold text-white">
                            D
                        </span>
                        <span>Dompetku</span>
                    </Link>
                    <h1 className="mt-4 text-2xl font-semibold tracking-tight">Masuk ke akun Anda</h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Belum punya akun?{' '}
                        <Link href="/register" className="font-medium text-emerald-700 hover:underline">
                            Daftar gratis
                        </Link>
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                    <Form action="/login" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm shadow-2xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        placeholder="nama@email.com"
                                    />
                                    {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
                                </div>

                                <div>
                                    <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                        Kata Sandi
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm shadow-2xs focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        placeholder="••••••••"
                                    />
                                    {errors.password && (
                                        <p className="mt-1.5 text-xs text-rose-600">{errors.password}</p>
                                    )}
                                </div>

                                <label className="flex items-center gap-2 text-sm text-slate-600">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        value="true"
                                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                    />
                                    <span>Ingat saya</span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {processing ? 'Memproses...' : 'Masuk'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </div>
    );
}
