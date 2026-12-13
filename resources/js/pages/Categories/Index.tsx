import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import AppLayout from '../../layouts/AppLayout';
import { type Category, COLOR_OPTIONS, type ColorName, getColorClass } from '../../types/dompetku';

interface CategoriesIndexProps {
    categories: Category[];
}

export default function CategoriesIndex({ categories }: CategoriesIndexProps) {
    const [showCreate, setShowCreate] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    const createForm = useForm({
        name: '',
        color: 'emerald' as ColorName,
    });

    const editForm = useForm({
        name: '',
        color: 'emerald' as ColorName,
    });

    function submitCreate(e: FormEvent) {
        e.preventDefault();
        createForm.post('/dashboard/categories', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                setShowCreate(false);
            },
        });
    }

    function openEdit(category: Category) {
        setEditingCategory(category);
        editForm.setData({
            name: category.name,
            color: category.color,
        });
    }

    function submitEdit(e: FormEvent) {
        e.preventDefault();
        if (!editingCategory) return;
        editForm.put(`/dashboard/categories/${editingCategory.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingCategory(null);
            },
        });
    }

    function handleDelete(category: Category) {
        if (
            window.confirm(
                `Hapus kategori "${category.name}"? Pengeluaran yang memakai kategori ini akan tetap tersimpan tanpa kategori.`,
            )
        ) {
            router.delete(`/dashboard/categories/${category.id}`, { preserveScroll: true });
        }
    }

    return (
        <AppLayout title="Kategori">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Kategori Pengeluaran</h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Kelompokkan pengeluaran Anda agar ringkasan bulanan lebih mudah dibaca.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowCreate((prev) => !prev)}
                        className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                    >
                        {showCreate ? 'Tutup Form' : '+ Tambah Kategori'}
                    </button>
                </div>

                {showCreate && (
                    <form
                        onSubmit={submitCreate}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                    >
                        <h2 className="text-base font-semibold text-slate-900">Buat Kategori Baru</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="cat-name" className="block text-xs font-medium text-slate-700">
                                    Nama Kategori
                                </label>
                                <input
                                    id="cat-name"
                                    type="text"
                                    required
                                    value={createForm.data.name}
                                    onChange={(e) => createForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Langganan, Pendidikan"
                                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                {createForm.errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">{createForm.errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="cat-color" className="block text-xs font-medium text-slate-700">
                                    Warna Label
                                </label>
                                <select
                                    id="cat-color"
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
                                {createForm.processing ? 'Menyimpan...' : 'Simpan Kategori'}
                            </button>
                        </div>
                    </form>
                )}

                {categories.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <p className="text-sm text-slate-600">Belum ada kategori yang dibuat.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.map((category) => {
                            const color = getColorClass(category.color);
                            return (
                                <div
                                    key={category.id}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2.5">
                                            <span className={`h-3 w-3 shrink-0 rounded-full ${color.dot}`} />
                                            <p className="truncate text-sm font-semibold text-slate-900">
                                                {category.name}
                                            </p>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {category.expenses_count ?? 0} pengeluaran
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(category)}
                                            className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            Ubah
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(category)}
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

                {editingCategory && (
                    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
                        <form onSubmit={submitEdit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-base font-semibold text-slate-900">Ubah Kategori</h2>

                            <div className="mt-4 space-y-3.5">
                                <div>
                                    <label htmlFor="edit-cat-name" className="block text-xs font-medium text-slate-700">
                                        Nama Kategori
                                    </label>
                                    <input
                                        id="edit-cat-name"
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
                                        htmlFor="edit-cat-color"
                                        className="block text-xs font-medium text-slate-700"
                                    >
                                        Warna Label
                                    </label>
                                    <select
                                        id="edit-cat-color"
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
                                    onClick={() => setEditingCategory(null)}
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
