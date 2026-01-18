# Auth API

Aplikasi ini adalah modul autentikasi backend yang mengimplementasikan **JWT (JSON Web Token)** dengan pola _Access Token_ dan _Refresh Token_. Sistem ini dirancang untuk menangani sesi pengguna dengan aman menggunakan mekanisme pembatalan token (_token revocation_).

## 🚀 Alur Kerja Autentikasi (Auth Flow)

Sistem ini memisahkan tanggung jawab antara akses data dan manajemen sesi:

### 1. Login (`POST /authentications`)

- **Input**: Mengirimkan `username` dan `password` di body request.
- **Validasi**: Mencocokkan kredensial dengan data di database PostgreSQL.
- **Generasi Token**:
  - **Access Token**: Berumur pendek (diatur oleh `ACCESS_TOKEN_AGE`), digunakan untuk otorisasi setiap request.
  - **Refresh Token**: Berumur panjang, digunakan untuk memperbarui access token.
- **Penyimpanan**: Refresh token disimpan di tabel `authentications` untuk validasi sesi di masa mendatang.

### 2. Penggunaan Access Token

Setiap request ke endpoint yang diproteksi harus menyertakan token di header:
`Authorization: Bearer <access_token>`

### 3. Memperbarui Sesi (`PUT /authentications`)

- **Tujuan**: Mendapatkan access token baru tanpa login ulang.
- **Proses**: Client mengirimkan `refreshToken`, server memverifikasi signature-nya, memastikan token masih terdaftar di database, lalu men-generate access token baru.

### 4. Logout (`DELETE /authentications`)

- **Tujuan**: Mengakhiri sesi pengguna.
- **Proses**: Menghapus `refreshToken` dari tabel `authentications`. Setelah dihapus, token tersebut tidak bisa lagi digunakan untuk meminta access token baru.

---

## 🛠 Arsitektur & Teknologi

### Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Migration**: node-pg-migrate

Proyek ini mengikuti prinsip **Clean Architecture** untuk skalabilitas dan kemudahan pengujian:

- **Interface (Abstract)**: `AuthenticationTokenManager`
- **Implementation**: `JwtTokenManager` (menggunakan library `jsonwebtoken`)
- **Use Cases**:
  - `LoginUserUseCase`
  - `RefreshAuthenticationUseCase`
  - `LogoutUserUseCase`
- **Repository**: `AuthenticationRepositoryPostgres` (untuk operasi database)
- **Error Handling**: Custom error menggunakan `InvariantError` untuk kegagalan validasi logika bisnis.

---

## ⚙️ Konfigurasi Environment

Buat file `.env` untuk digunakan pada production dan `.test.env` untuk digunakan pada development dengan isi sebagai berikut

```env
# HTTP SERVER
HOST=<your_host>
PORT=<your_port>

# POSTGRES
PGHOST=<db_host>
PGUSER=<db_user>
PGDATABASE=<db_name>
PGPASSWORD=<db_user_password>
PGPORT=<db_port>

# TOKENIZE
ACCESS_TOKEN_KEY=<your_secret_key_1>
REFRESH_TOKEN_KEY=<your_secret_key_2>
ACCESS_TOKEN_AGE=<your_token_age>
```

## 🚦 API Endpoints

| Method     | Endpoint           | Fungsi                                             |
| :--------- | :----------------- | :------------------------------------------------- |
| **POST**   | `/authentications` | Login (Mendapatkan Access & Refresh Token)         |
| **PUT**    | `/authentications` | Memperbarui Access Token menggunakan Refresh Token |
| **DELETE** | `/authentications` | Logout (Menghapus Refresh Token dari DB)           |

## 🧪 Cara Menjalankan Proyek

Ikuti langkah-langkah di bawah ini untuk menjalankan proyek di lingkungan lokal Anda:

1. **Instalasi Dependensi**

Gunakan NPM untuk menginstal semua pustaka yang dibutuhkan:

```bash
npm install
```

2. **Konfigurasi Database**

Pastikan PostgreSQL Anda sudah aktif serta telah membuat database untuk production dan testing, lalu jalankan migrasi untuk membuat struktur tabel:

```bash
# Migrasi untuk database utama
npm run migrate up

# Migrasi untuk database testing
npm run migrate:test up
```

3. **Menjalankan Aplikasi**

Gunakan perintah berikut untuk menjalankan server dalam mode pengembangan (development):

```bash
   npm run start:dev
```

4. **Menjalankan Pengujian (Testing)**

Untuk memastikan semua fungsi berjalan dengan benar, jalankan perintah test:

```bash
   npm run test:all
```
