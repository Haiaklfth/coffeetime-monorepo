import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Seed Akun Admin & Customer
  const admin = await prisma.user.upsert({
    where: { email: 'admin@coffeetime.com' },
    update: {},
    create: {
      name: 'Admin CoffeeTime',
      email: 'admin@coffeetime.com',
      password: hashedPassword,
      phone: '081234567890',
      role: 'ADMIN',
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'customer@coffeetime.com' },
    update: {},
    create: {
      name: 'Budi Pelanggan',
      email: 'customer@coffeetime.com',
      password: hashedPassword,
      phone: '089876543210',
      role: 'CUSTOMER',
    },
  });

  // 2. Seed Produk Kopi Single Origin (sesuai UI CoffeeTime)
  const productCount = await prisma.product.count();
  if (productCount === 0) {
    const initialProducts = [
      {
        name: 'Gayo Arabica',
        description: 'Gayo, Aceh · Fruity dan floral',
        price: 85000,
        stock: 40,
        imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600',
      },
      {
        name: 'Toraja Coffee',
        description: 'Toraja, Sulawesi Selatan · Earthy dan cokelat',
        price: 90000,
        stock: 35,
        imageUrl: 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?w=600',
      },
      {
        name: 'Kintamani Coffee',
        description: 'Kintamani, Bali · Citrus dan karamel',
        price: 88000,
        stock: 30,
        imageUrl: 'https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?w=600',
      },
    ];

    for (const item of initialProducts) {
      await prisma.product.create({
        data: {
          ...item,
          variants: {
            create: [
              {
                weightGram: 200,
                price: item.price,
                stock: item.stock,
                isActive: true,
              },
            ],
          },
        },
      });
    }
  }

  console.log('✅ Seeding selesai:', { admin: admin.email, customer: customer.email });
}

main()
  .catch((e) => {
    console.error('❌ Seeding gagal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });