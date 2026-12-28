# CoffeeTime - Backend API

Backend REST API untuk aplikasi e-commerce biji kopi mentah asli Nusantara (CoffeeTime). Stack yang dipakai: Node.js, Express, TypeScript, Prisma ORM v7, dan PostgreSQL (arsitektur berlapis / SOLID).

## Menjalankan di Lokal

1. Masuk ke folder backend lalu install dependencies:
   ```bash
   cd apps/backend
   npm install
   ```

2. Salin `.env.example` ke `.env`, lalu sesuaikan username/password PostgreSQL lokal masing-masing:
   ```bash
   cp .env.example .env
   ```

3. Generate Prisma Client, jalankan migrasi, dan isi data awal (seeding):
   ```bash
   npx prisma generate
   npx prisma migrate dev
   npx prisma db seed
   ```

4. Jalankan server development:
   ```bash
   npm run dev
   ```
   Default jalan di `http://localhost:5000`. Kalau mau cek isi database lewat browser, jalankan `npx prisma studio`.

## Akun Default (Seeder)

| Role | Email | Password |
| :--- | :--- | :--- |
| ADMIN | `admin@coffeetime.com` | `password123` |
| CUSTOMER | `customer@coffeetime.com` | `password123` |

## Daftar Endpoint

Untuk endpoint yang butuh login/auth, kirim header berikut:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Auth (`/api/auth`)
- `POST /api/auth/register` - Daftar akun baru (`name`, `email`, `password`, `phone?`, `role?`).
- `POST /api/auth/login` - Login untuk dapat JWT token (`email`, `password`).
- `POST /api/auth/forgot-password` - Buat token reset password yang berlaku 15 menit (`email`). Karena belum pakai SMTP, token sementara dikembalikan lewat `data.resetToken`.
- `POST /api/auth/reset-password` - Reset password (`email`, `token`, `newPassword`, min. 6 karakter). Token cuma bisa dipakai sekali.

### Products (`/api/products`)
- `GET /api/products` - Ambil katalog produk biji kopi aktif (Publik).
- `GET /api/products/:id` - Detail satu produk (Publik).
- `GET /api/products/admin/all` - Semua produk termasuk yang diarsipkan (Admin).
- `POST /api/products` - Tambah produk baru (Admin).
- `PATCH /api/products/:id` - Update data atau stok produk (Admin).
- `PATCH /api/products/:id/archive` - Arsipkan produk / soft delete (Admin).

### Orders (`/api/orders`)
- `POST /api/orders` - Checkout pesanan biji kopi dan potong stok otomatis (Customer).
  ```json
  {
    "shippingAddress": "Jl. Margonda Raya No. 100, Depok",
    "notes": "Packing rapat dan lapisi bubble wrap tebal",
    "paymentMethod": "GATEWAY",
    "items": [
      { "productId": "uuid-produk", "quantity": 2 }
    ]
  }
  ```
  Nilai `paymentMethod`: `"GATEWAY"` atau `"MANUAL_TRANSFER"`. Nilai `quantity` mengikuti satuan kemasan produk di katalog.
- `GET /api/orders/my` - Riwayat pesanan milik customer yang login (Customer).
- `GET /api/orders` - Semua pesanan masuk (Admin).
- `GET /api/orders/:id` - Detail pesanan beserta pembayaran, kurir, dan riwayat status (Auth).
- `PATCH /api/orders/:id/status` - Update status pesanan ke `PROCESSING`, `READY_TO_SHIP`, atau `CANCELLED` (Admin).
- `POST /api/orders/:id/ship` - Input data kurir dan ubah status ke `SHIPPING` (`courierName`, `courierPhone?`, `notes?`) (Admin).
- `PATCH /api/orders/:id/complete` - Konfirmasi pesanan sudah diterima / `COMPLETED` (Customer).
- `POST /api/orders/:orderId/payment` - Upload file bukti transfer lewat `multipart/form-data` dengan field `proof`, `proofImage`, atau `image` (Customer).

Contoh upload dari React:

```ts
const formData = new FormData();
formData.append('proof', selectedFile);

await fetch(`/api/orders/${orderId}/payment`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: formData,
});
```

Format yang diterima JPEG, PNG, dan WebP maksimal 5MB. File disimpan di `apps/backend/uploads/`.

### Payments (`/api/payments`)
- `POST /api/payments/:orderId/proof` - Kirim URL bukti transfer manual (`proofImageUrl`) (Customer).
- `POST /api/payments/:orderId/gateway-callback` - Konfirmasi pelunasan otomatis dari payment gateway (Auth).
- `PATCH /api/payments/:orderId/verify` - Verifikasi pembayaran manual (`action`: `"APPROVE"` / `"REJECT"`, `rejectionReason?`) (Admin).
- `GET /api/admin/payments/:id/proof` - Lihat file bukti pembayaran berdasarkan `id` Payment, atau fallback ke `orderId` (Admin).

## Testing End-to-End

Pastikan PostgreSQL aktif, lalu jalankan migrasi, seeder, dan server di terminal pertama:

```bash
cd apps/backend
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Di terminal kedua, jalankan skrip e2e. Pakai database dev lokal karena tes ini bakal bikin data dummy:

```bash
cd apps/backend
npm run test:e2e
```

Default mengarah ke `http://localhost:5000`, bisa diganti lewat environment variable `API_BASE_URL`.
