# 🏘️ RT Management System

![Laravel](https://img.shields.io/badge/Laravel-13.15.0-red)
![PHP](https://img.shields.io/badge/PHP-8.4.8-blue)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB)
![MySQL](https://img.shields.io/badge/MySQL-8-orange)
![License](https://img.shields.io/badge/License-MIT-green)

Sistem Administrasi RT berbasis web yang digunakan untuk mengelola data penghuni, rumah, tagihan iuran, pembayaran, pengeluaran, serta laporan keuangan RT secara terintegrasi.

---

# 🔗 Repository

GitHub Repository:

https://github.com/ListyaDwiSubagya/rt-management

---

# ✨ Fitur Utama

## 🔐 Autentikasi

- Login Admin
- Logout Admin
- Laravel Sanctum Authentication
- Token Based Authentication

---

## 👥 Manajemen Penghuni

- Tambah penghuni
- Edit penghuni
- Hapus penghuni
- Upload foto KTP
- Status penghuni tetap atau kontrak
- Data nomor telepon
- Status pernikahan

---

## 🏠 Manajemen Rumah

- Tambah rumah
- Edit rumah
- Hapus rumah
- Assign penghuni ke rumah
- Penghuni keluar rumah
- Histori penghuni rumah
- Status rumah dihuni atau kosong

---

## 📄 Manajemen Tagihan

- Generate tagihan bulanan otomatis
- Iuran Satpam
- Iuran Kebersihan
- Jatuh tempo tagihan
- Status lunas dan belum lunas

---

## 💳 Pembayaran

- Catat pembayaran tagihan
- Upload bukti pembayaran
- Keterangan pembayaran
- Update status tagihan otomatis

---

## 💸 Pengeluaran

- Tambah pengeluaran RT
- Edit pengeluaran
- Hapus pengeluaran
- Kategori pengeluaran
- Histori pengeluaran

---

## 📊 Dashboard & Laporan

- Total rumah
- Rumah dihuni
- Rumah kosong
- Total penghuni
- Tagihan belum lunas
- Pemasukan bulanan
- Pengeluaran bulanan
- Saldo bulanan
- Laporan bulanan
- Laporan tahunan
- Grafik arus kas

---

# 🛠 Tech Stack

| Layer | Teknologi |
|---------|---------|
| Backend | Laravel 13.15.0 |
| PHP | PHP 8.4.8 |
| Database | MySQL |
| Authentication | Laravel Sanctum |
| Frontend | React 18 |
| Routing | React Router DOM 7 |
| Build Tool | Vite 6 |
| HTTP Client | Axios |
| State Management | TanStack Query |
| Form Validation | React Hook Form |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |

---

# 📦 Backend Dependencies

Package yang digunakan pada backend:

| Package | Versi |
|----------|---------|
| laravel/framework | 13.15.0 |
| laravel/sanctum | 4.3.2 |
| laravel/tinker | 3.0.2 |
| fakerphp/faker | 1.24.1 |
| laravel/pint | 1.29.1 |
| phpunit/phpunit | 12.5.29 |
| mockery/mockery | 1.6.12 |
| nunomaduro/collision | 8.9.4 |

Install dependency backend:

```bash
composer install
```

---

# 📦 Frontend Dependencies

Dependencies utama:

| Package | Versi |
|----------|---------|
| react | 18.3.1 |
| react-dom | 18.3.1 |
| react-router-dom | 7.17.0 |
| axios | 1.17.0 |
| react-hook-form | 7.78.0 |
| @tanstack/react-query | 5.101.0 |
| recharts | 3.8.1 |
| lucide-react | 0.517.0 |
| clsx | 2.1.1 |

Development Dependencies:

| Package | Versi |
|----------|---------|
| vite | 6.4.3 |
| tailwindcss | 3.4.19 |
| postcss | 8.5.15 |
| autoprefixer | 10.5.0 |
| eslint | 9.13.0 |

Install dependency frontend:

```bash
npm install
```

---

# ⚙️ Prasyarat

Pastikan software berikut telah terinstall:

| Software | Versi Minimum |
|----------|----------|
| PHP | 8.4+ |
| Composer | 2.7+ |
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8+ |
| Git | 2+ |

---

# 📁 Struktur Project

```text
rt-management/
│
├── backend/
│   ├── app/
│   ├── database/
│   ├── routes/
│   ├── storage/
│   ├── public/
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── layouts/
    │   ├── pages/
    │   ├── hooks/
    │   ├── context/
    │   └── App.jsx
    │
    └── package.json
```

---

# 🚀 Instalasi Backend

## 1. Clone Repository

```bash
git clone https://github.com/ListyaDwiSubagya/rt-management.git

cd rt-management
```

---

## 2. Masuk Folder Backend

```bash
cd backend
```

---

## 3. Install Dependency

```bash
composer install
```

---

## 4. Copy File Environment

Windows:

```bash
copy .env.example .env
```

Linux / Mac:

```bash
cp .env.example .env
```

---

## 5. Generate Application Key

```bash
php artisan key:generate
```

---

## 6. Buat Database

Buat database baru:

```sql
CREATE DATABASE backend;
```

---

## 7. Konfigurasi Environment

Edit file `.env`

```env
APP_NAME=Laravel
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=backend
DB_USERNAME=root
DB_PASSWORD=
```

---

## 8. Jalankan Migration

```bash
php artisan migrate
```

Jika database sudah pernah digunakan:

```bash
php artisan migrate:fresh
```

---

## 9. Jalankan Seeder

```bash
php artisan db:seed
```

---

## 10. Buat Storage Link

```bash
php artisan storage:link
```

---

## 11. Jalankan Backend

```bash
php artisan serve
```

Backend akan berjalan di:

```text
http://127.0.0.1:8000
```

---

# 💻 Instalasi Frontend

Masuk ke folder frontend:

```bash
cd frontend
```

Install dependency:

```bash
npm install
```

Pastikan file axios menggunakan URL backend:

```javascript
baseURL: "http://127.0.0.1:8000/api"
```

Jalankan frontend:

```bash
npm run dev
```

Frontend berjalan di:

```text
http://localhost:5173
```

---

# ▶️ Menjalankan Aplikasi

Jalankan backend dan frontend secara bersamaan.

Backend:

```bash
cd backend

php artisan serve
```

Frontend:

```bash
cd frontend

npm run dev
```

---

# 🌐 URL Aplikasi

Frontend:

```text
http://localhost:5173
```

Backend API:

```text
http://127.0.0.1:8000/api
```

---

# 🔑 Akun Default

Seeder akan membuat akun admin:

| Field | Value |
|---------|---------|
| Email | admin@rt.com |
| Password | password123 |

---

# ✅ API Testing Status

Endpoint berikut telah berhasil diuji menggunakan Postman:

| Endpoint | Status |
|----------|----------|
| Login | ✅ |
| Logout | ✅ |
| Get User | ✅ |
| CRUD Penghuni | ✅ |
| CRUD Rumah | ✅ |
| Assign Penghuni | ✅ |
| Penghuni Keluar Rumah | ✅ |
| Generate Tagihan Bulanan | ✅ |
| CRUD Tagihan | ✅ |
| CRUD Pembayaran | ✅ |
| CRUD Pengeluaran | ✅ |
| Dashboard | ✅ |
| Laporan Bulanan | ✅ |
| Laporan Tahunan | ✅ |

---

# 🔌 API Endpoints

Base URL:

```text
http://127.0.0.1:8000/api
```

### Authentication

```http
POST /login
POST /logout
GET  /me
```

### Penghuni

```http
GET    /penghuni
POST   /penghuni
GET    /penghuni/{id}
PUT    /penghuni/{id}
DELETE /penghuni/{id}
```

### Rumah

```http
GET    /rumah
POST   /rumah
GET    /rumah/{id}
PUT    /rumah/{id}
DELETE /rumah/{id}

POST   /rumah/{id}/penghuni
PUT    /rumah/{id}/penghuni/keluar
```

### Tagihan

```http
GET    /tagihan
POST   /tagihan
GET    /tagihan/{id}
PUT    /tagihan/{id}
DELETE /tagihan/{id}

POST   /tagihan/generate-bulanan
```

### Pembayaran

```http
GET    /pembayaran
POST   /pembayaran
GET    /pembayaran/{id}
DELETE /pembayaran/{id}
```

### Pengeluaran

```http
GET    /pengeluaran
POST   /pengeluaran
GET    /pengeluaran/{id}
PUT    /pengeluaran/{id}
DELETE /pengeluaran/{id}
```

### Dashboard & Laporan

```http
GET /dashboard

GET /laporan/bulanan?bulan=7&tahun=2026

GET /laporan/tahunan?tahun=2026
```

---

# 🗃️ Database Tables

- users
- penghuni
- rumah
- penghuni_rumah
- tagihan
- pembayaran
- pengeluaran
- personal_access_tokens

---

# ❗ Troubleshooting

## Cache Error

```bash
php artisan optimize:clear
```

## Migration Error

```bash
php artisan migrate:fresh --seed
```

## Storage Link Error

```bash
php artisan storage:link --force
```

## Unauthorized

Login kembali untuk mendapatkan token baru.

## CORS Error

Gunakan:

```text
http://127.0.0.1:8000/api
```

bukan:

```text
http://localhost:8000/api
```

---

# 👨‍💻 Author

**Listya Dwi Subagya**

GitHub:
https://github.com/ListyaDwiSubagya

LinkedIn:
https://linkedin.com/in/listyadwis

Repository:
https://github.com/ListyaDwiSubagya/rt-management
