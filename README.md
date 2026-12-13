# Dompetku

Aplikasi manajemen keuangan pribadi untuk mencatat pengeluaran, pemasukan, transfer antar dompet, anggaran bulanan (*Perencana Anggaran*), dan target tabungan. Dibangun menggunakan **Laravel for Go** dengan **Inertia + React + TypeScript + Tailwind CSS**.

## Fitur Utama

- **Dashboard Ringkas:** Arus kas bulan ini (pemasukan vs pengeluaran), grafik tren 6 bulan, proporsi pengeluaran per kategori, peringatan budget otomatis, formulir catat pengeluaran cepat, dan ringkasan dompet & target.
- **Multi-Dompet & Top Up:** Kelola beberapa dompet sekaligus (tunai, rekening bank, e-wallet) dengan label warna dan fitur tambah saldo.
- **Catatan Pengeluaran & Export CSV:** Catat, ubah, hapus pengeluaran dengan pemotongan/pengembalian saldo dompet otomatis, filter berdasarkan pencarian/dompet/kategori/bulan, serta export ke CSV.
- **Pemasukan & Transfer Antar Dompet:** Catat sumber pemasukan dan pindahkan saldo antar dompet tanpa memengaruhi catatan pengeluaran.
- **Perencana Anggaran:** Atur batas anggaran bulanan per kategori lengkap dengan indikator status (*Aman*, *Hampir Habis*, *Melebihi Batas*).
- **Target Tabungan:** Buat target tabungan (misalnya liburan atau dana darurat) dan setor tabungan baik secara manual maupun langsung dari dompet.
- **Tagihan Rutin:** Jadwalkan pengeluaran berulang (mingguan/bulanan) yang diproses otomatis saat jatuh tempo oleh scheduler.
- **Privasi & Tema:** Sensor nominal (`Rp ****`) dengan tombol ikon mata serta tombol **Dark Mode**.
- **Role Admin:** Panel `/dashboard/admin` khusus pengguna dengan role `admin` untuk memantau statistik global pengguna dan transaksi.
- **Pengaturan Akun:** Ubah nama, email, dan kata sandi melalui `/dashboard/settings`.

## Teknologi

- **Backend:** Go (`go.laravel.com` v0.3.0), MySQL
- **Frontend:** Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, Vite Plus

## Prasyarat

- Go 1.27+
- Node.js 22+ & npm
- MySQL / MariaDB

## Instalasi & Menjalankan Lokal

1. **Salin konfigurasi environment:**
   ```sh
   cp .env.example .env
   ```
   Sesuaikan `DATABASE_URL` pada `.env` (default: `mysql://root@127.0.0.1/dompetku`).

2. **Install dependensi frontend:**
   ```sh
   npm install
   ```

3. **Jalankan migrasi database (dan seeder opsional):**
   ```sh
   go run . migrate
   # opsional: isi akun contoh (test@example.com & admin@example.com)
   go run . db:seed
   ```

4. **Jalankan server pengembangan:**
   ```sh
   npm run dev
   ```
   Buka `http://localhost:8000` di browser Anda.

## Daftar Rute Utama

| Halaman | Rute |
| --- | --- |
| Landing Page | `/` |
| Masuk / Daftar | `/login`, `/register` |
| Dashboard | `/dashboard` |
| Pengeluaran & Export CSV | `/dashboard/expenses`, `/dashboard/expenses/export` |
| Pemasukan | `/dashboard/incomes` |
| Transfer Antar Dompet | `/dashboard/transfers` |
| Tagihan Rutin | `/dashboard/recurring` |
| Perencana Anggaran | `/dashboard/budgets` |
| Target Tabungan | `/dashboard/targets` |
| Dompet | `/dashboard/wallets` |
| Kategori | `/dashboard/categories` |
| Pengaturan Akun | `/dashboard/settings` |
| Dashboard Admin | `/dashboard/admin` |

## Pengujian & Build

```sh
# Jalankan seluruh feature test Go
go test ./...

# Periksa kode Go
go vet ./...

# Typecheck & lint/format frontend
npm run types:check
npm run check

# Build aset produksi
npm run build
```

## Lisensi

Proyek ini menggunakan lisensi [MIT](LICENSE.md).
