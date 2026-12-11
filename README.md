# ☕ CoffeeTime — Backend API & Database

Backend REST API untuk aplikasi e-commerce pemesanan kopi **CoffeeTime**, dibangun menggunakan **Node.js, Express, TypeScript, Prisma ORM v7, dan PostgreSQL** dengan arsitektur berlapis berbasis prinsip **SOLID**.

---

## 🚀 Cara Menjalankan Project (Untuk Tim)

1. **Masuk ke direktori backend & install dependencies**
   ```bash
   cd apps/backend
   npm install
   ```

2. **Konfigurasi Environment Variables**
   Salin file `.env.example` menjadi `.env`, lalu sesuaikan username/password PostgreSQL lokal masing-masing:
   ```bash
   cp .env.example .env
   ```

3. **Generate Prisma Client, Migrasi Database & Seeding Data Awal**
   ```bash
   npx prisma generate
   npx prisma migrate dev
   npx prisma db seed
   ```

4. **Jalankan Server Development**
   ```bash
   npm run dev
   ```
   Server berjalan di `http://localhost:5000`. Untuk melihat isi database lewat browser, jalankan `npx prisma studio`.

---

## 🔑 Akun Default (Hasil Seeding)

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@coffeetime.com` | `password123` |
| **CUSTOMER** | `customer@coffeetime.com` | `password123` |

---

## 📡 Daftar Endpoint API

> Untuk endpoint yang membutuhkan autentikasi, sertakan header:  
> `Authorization: Bearer <JWT_TOKEN>`

### 1. Auth (`/api/auth`)
* `POST /api/auth/register` — Registrasi akun baru (`name`, `email`, `password`, `phone?`, `role?`)
* `POST /api/auth/login` — Login & mendapatkan JWT Token (`email`, `password`)
* `POST /api/auth/forgot-password` — Membuat token reset 15 menit (`email`); token dikembalikan di `data.resetToken` untuk simulasi tanpa SMTP.
* `POST /api/auth/reset-password` — Reset password (`email`, `token`, `newPassword`; minimal 6 karakter). Token hanya bisa digunakan sekali.

### 2. Products (`/api/products`)
* `GET /api/products` — Katalog produk aktif (Publik)
* `GET /api/products/:id` — Detail produk (Publik)
* `GET /api/products/admin/all` — Semua produk termasuk arsip (**Admin**)
* `POST /api/products` — Tambah produk baru (**Admin**)
* `PATCH /api/products/:id` — Update data/stok produk (**Admin**)
* `PATCH /api/products/:id/archive` — Arsipkan produk / *soft delete* (**Admin**)

### 3. Orders (`/api/orders`)
* `POST /api/orders` — Checkout pesanan & potong stok otomatis (**Customer**)
  ```json
  {
    "shippingAddress": "Jl. Margonda Raya No. 100, Depok",
    "notes": "Less sugar",
    "paymentMethod": "GATEWAY",
    "items": [
      { "productId": "uuid-produk", "quantity": 2 }
    ]
  }
  ```
  *(Nilai `paymentMethod`: `"GATEWAY"` atau `"MANUAL_TRANSFER"`)*
* `GET /api/orders/my` — Riwayat pesanan milik Customer (**Customer**)
* `GET /api/orders` — Semua pesanan masuk (**Admin**)
* `GET /api/orders/:id` — Detail pesanan, pembayaran, kurir & riwayat status (**Auth**)
* `PATCH /api/orders/:id/status` — Update status pesanan (`PROCESSING`, `READY_TO_SHIP`, `CANCELLED`) (**Admin**)
* `POST /api/orders/:id/ship` — Input kurir & ubah status ke `SHIPPING` (`courierName`, `courierPhone?`, `notes?`) (**Admin**)
* `PATCH /api/orders/:id/complete` — Konfirmasi pesanan diterima (`COMPLETED`) (**Customer**)
* `POST /api/orders/:orderId/payment` — Upload file bukti transfer menggunakan `multipart/form-data` dengan field `proof`, `proofImage`, atau `image` (**Customer**)

Contoh integrasi React:
```ts
const formData = new FormData();
formData.append('proof', selectedFile);
await fetch(`/api/orders/${orderId}/payment`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: formData,
});
```
File gambar JPEG, PNG, dan WebP maksimal 5MB disimpan di `apps/backend/uploads/`.

### 4. Payments (`/api/payments`)
* `POST /api/payments/:orderId/proof` — Upload URL bukti transfer manual (`proofImageUrl`) (**Customer**)
* `POST /api/payments/:orderId/gateway-callback` — Konfirmasi pelunasan otomatis via Payment Gateway (**Auth**)
* `PATCH /api/payments/:orderId/verify` — Verifikasi pembayaran manual (`action`: `"APPROVE"` / `"REJECT"`, `rejectionReason?`) (**Admin**)
* `GET /api/admin/payments/:id/proof` — Melihat file bukti pembayaran dengan `id` Payment atau fallback `orderId` (**Admin**)

### Pengujian end-to-end
Jalankan PostgreSQL, migrasi dan seeder, lalu nyalakan server backend di terminal pertama:
```bash
cd apps/backend
npx prisma migrate dev
npx prisma db seed
npm run dev
```
Di terminal kedua, jalankan skenario API end-to-end. Gunakan database development lokal karena skrip membuat data uji:
```bash
cd apps/backend
npm run test:e2e
```
Base URL default adalah `http://localhost:5000`; dapat diganti dengan environment variable `API_BASE_URL`.
