import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const catalog = [
  { name: 'Gayo Arabica Green Beans', origin: 'Gayo, Aceh', notes: 'floral, citrus, dan madu', price: 85000, stock: 40 },
  { name: 'Toraja Sapan Green Beans', origin: 'Toraja, Sulawesi Selatan', notes: 'rempah, kakao, dan body penuh', price: 90000, stock: 35 },
  { name: 'Kintamani Bali Green Beans', origin: 'Kintamani, Bali', notes: 'citrus, karamel, dan manis lembut', price: 88000, stock: 30 },
  { name: 'Flores Bajawa Green Beans', origin: 'Bajawa, Flores', notes: 'cokelat, kacang, dan buah matang', price: 82000, stock: 28 },
  { name: 'Java Ijen Green Beans', origin: 'Ijen, Jawa Timur', notes: 'herbal, gula merah, dan seimbang', price: 79000, stock: 25 },
  { name: 'Papua Wamena Green Beans', origin: 'Wamena, Papua', notes: 'buah tropis, floral, dan bersih', price: 95000, stock: 18 },
];

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@coffeetime.com' }, update: {},
    create: { name: 'Admin CoffeeTime', email: 'admin@coffeetime.com', password: hashedPassword, phone: '081234567890', role: 'ADMIN' },
  });
  const customer = await prisma.user.upsert({
    where: { email: 'customer@coffeetime.com' }, update: {},
    create: { name: 'Budi Pelanggan', email: 'customer@coffeetime.com', password: hashedPassword, phone: '089876543210', role: 'CUSTOMER' },
  });

  const seededProducts = [];
  for (const item of catalog) {
    const productData = { description: `${item.origin} · biji kopi mentah Nusantara; ${item.notes}. Disortasi dan dikemas tanpa disangrai.`, price: item.price, stock: item.stock, isActive: true, archivedAt: null };
    const existingProduct = await prisma.product.findFirst({ where: { name: item.name } });
    const product = existingProduct
      ? await prisma.product.update({ where: { id: existingProduct.id }, data: productData })
      : await prisma.product.create({ data: { name: item.name, ...productData } });
    const variants = [];
    for (const [weightGram, multiplier] of [[200, 1], [500, 2.35], [1000, 4.5]] as const) {
      const variant = await prisma.productVariant.upsert({
        where: { productId_weightGram: { productId: product.id, weightGram } },
        update: { price: Math.round(item.price * multiplier), stock: Math.max(5, Math.round(item.stock * (weightGram === 200 ? 1 : weightGram === 500 ? 0.65 : 0.4))), isActive: true },
        create: { productId: product.id, weightGram, price: Math.round(item.price * multiplier), stock: Math.max(5, Math.round(item.stock * (weightGram === 200 ? 1 : weightGram === 500 ? 0.65 : 0.4))), isActive: true },
      });
      variants.push(variant);
    }
    seededProducts.push({ product, variant: variants[0] });
  }

  // Bring products from the previous seed version into the same green bean catalog.
  const legacyProducts = [
    { name: 'Gayo Arabica', origin: 'Gayo, Aceh', price: 85000, stock: 40 },
    { name: 'Toraja Coffee', origin: 'Toraja, Sulawesi Selatan', price: 90000, stock: 35 },
    { name: 'Kintamani Coffee', origin: 'Kintamani, Bali', price: 88000, stock: 30 },
  ];
  for (const item of legacyProducts) {
    const product = await prisma.product.findFirst({ where: { name: item.name } });
    if (!product) continue;
    await prisma.product.update({ where: { id: product.id }, data: { description: `${item.origin} · biji kopi mentah Nusantara. Disortasi dan dikemas tanpa disangrai.`, isActive: true, archivedAt: null } });
    for (const [weightGram, multiplier] of [[200, 1], [500, 2.35], [1000, 4.5]] as const) {
      await prisma.productVariant.upsert({
        where: { productId_weightGram: { productId: product.id, weightGram } },
        update: { price: Math.round(item.price * multiplier), stock: Math.max(5, Math.round(item.stock * (weightGram === 200 ? 1 : weightGram === 500 ? 0.65 : 0.4))), isActive: true },
        create: { productId: product.id, weightGram, price: Math.round(item.price * multiplier), stock: Math.max(5, Math.round(item.stock * (weightGram === 200 ? 1 : weightGram === 500 ? 0.65 : 0.4))), isActive: true },
      });
    }
  }

  const reviewed = seededProducts.slice(0, 3);
  const order = await prisma.order.upsert({
    where: { orderNumber: 'CT-SEED-REVIEW-2027' },
    update: { userId: customer.id, totalAmount: reviewed.reduce((sum, item) => sum + item.variant.price, 0), shippingAddress: 'Alamat contoh untuk data ulasan seed', status: 'COMPLETED' },
    create: {
      orderNumber: 'CT-SEED-REVIEW-2027', userId: customer.id,
      totalAmount: reviewed.reduce((sum, item) => sum + item.variant.price, 0), shippingAddress: 'Alamat contoh untuk data ulasan seed', status: 'COMPLETED',
      items: { create: reviewed.map(({ product, variant }) => ({ productId: product.id, variantId: variant.id, weightGram: variant.weightGram, quantity: 1, unitPrice: variant.price, subtotal: variant.price })) },
    },
  });
  for (const [index, { product }] of reviewed.entries()) {
    await prisma.productReview.upsert({
      where: { productId_userId: { productId: product.id, userId: customer.id } }, update: { orderId: order.id, rating: [5, 4, 5][index], comment: ['Green beans tersortasi rapi dan karakter asalnya terasa jelas.', 'Biji mentah bersih dengan informasi pascapanen yang membantu.', 'Kemasan aman, biji utuh, dan aroma green beans segar.'][index] },
      create: { productId: product.id, userId: customer.id, orderId: order.id, rating: [5, 4, 5][index], comment: ['Green beans tersortasi rapi dan karakter asalnya terasa jelas.', 'Biji mentah bersih dengan informasi pascapanen yang membantu.', 'Kemasan aman, biji utuh, dan aroma green beans segar.'][index] },
    });
  }

  console.log('Seeding selesai:', { admin: admin.email, customer: customer.email, products: await prisma.product.count(), reviews: reviewed.length });
}

main()
  .catch((error) => { console.error('Seeding gagal:', error); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); await pool.end(); });
