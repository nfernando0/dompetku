import { Head, Link } from '@inertiajs/react';

export default function Welcome() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <Head title="Dompetku — Catat Pengeluaran Harian dengan Mudah" />

            <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
                <div className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-base font-bold text-white">
                        D
                    </span>
                    <span>Dompetku</span>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        href="/login"
                        className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200/70"
                    >
                        Masuk
                    </Link>
                    <Link
                        href="/register"
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700"
                    >
                        Daftar Gratis
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
                <div className="mx-auto max-w-3xl text-center">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20">
                        Aplikasi Dompet &amp; Catatan Pengeluaran
                    </span>
                    <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                        Kendalikan pengeluaran harian dari satu tempat.
                    </h1>
                    <p className="mt-4 text-base text-slate-600 sm:text-lg">
                        Kelola beberapa dompet sekaligus, catat setiap pengeluaran dalam hitungan detik, dan pantau
                        ringkasan belanja bulanan berdasarkan kategori.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/register"
                            className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                        >
                            Mulai Catat Sekarang
                        </Link>
                        <Link
                            href="/login"
                            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
                        >
                            Sudah Punya Akun
                        </Link>
                    </div>
                </div>

                <div className="mt-16 grid gap-6 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg font-semibold text-emerald-700">
                            Rp
                        </div>
                        <h2 className="mt-4 text-base font-semibold text-slate-900">Multi-Dompet</h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Pisahkan saldo tunai, rekening bank, dan e-wallet. Saldo otomatis berkurang saat Anda
                            mencatat pengeluaran.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg font-semibold text-amber-700">
                            #
                        </div>
                        <h2 className="mt-4 text-base font-semibold text-slate-900">Kategori Fleksibel</h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Langsung tersedia kategori makanan, transportasi, tagihan, dan lainnya. Tambah kategori
                            khusus sesuai kebutuhan.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg font-semibold text-blue-700">
                            %
                        </div>
                        <h2 className="mt-4 text-base font-semibold text-slate-900">Ringkasan Bulanan</h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Lihat total pengeluaran bulan ini, proporsi per kategori, dan filter riwayat transaksi
                            dengan cepat.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
