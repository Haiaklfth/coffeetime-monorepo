import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import fs from 'node:fs/promises';
import path from 'node:path';

const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:5000';
const unique = Date.now();
const registeredEmail = `e2e-${unique}@coffeetime.test`;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
const testOrderIds: string[] = [];
let testProductId: string | undefined;
let uploadedProofLocation: string | undefined;

async function request(path: string, options: { method?: string; token?: string; body?: unknown; expected?: number } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  const data = await response.json() as { success?: boolean; data?: any; message?: string };
  const expected = options.expected ?? 200;
  if (response.status !== expected) throw new Error(`${options.method ?? 'GET'} ${path}: expected ${expected}, got ${response.status} (${data.message ?? 'no message'})`);
  return data;
}

async function run() {
  await request('/api/health');
  await request('/api/auth/register', { method: 'POST', expected: 201, body: { name: 'E2E User', email: registeredEmail, password: 'oldpass123' } });
  const forgot = await request('/api/auth/forgot-password', { method: 'POST', body: { email: registeredEmail } });
  if (typeof forgot.data?.resetToken !== 'string') throw new Error('Forgot password did not return resetToken');
  await request('/api/auth/reset-password', { method: 'POST', body: { email: registeredEmail, token: forgot.data.resetToken, newPassword: 'newpass123' } });
  await request('/api/auth/login', { method: 'POST', body: { email: registeredEmail, password: 'newpass123' } });
  const adminLogin = await request('/api/auth/login', { method: 'POST', body: { email: 'admin@coffeetime.com', password: 'password123' } });
  const customerLogin = await request('/api/auth/login', { method: 'POST', body: { email: 'customer@coffeetime.com', password: 'password123' } });
  const admin = adminLogin.data.user.token ?? adminLogin.data.token;
  const customer = customerLogin.data.user.token ?? customerLogin.data.token;
  if (!admin || !customer) throw new Error('Admin/customer login token missing');

  const catalog = await request('/api/products');
  if (!Array.isArray(catalog.data)) throw new Error('Public product catalog is not an array');
  await request('/api/products/admin/all', { token: customer, expected: 403 });
  await request('/api/products/admin/all', { expected: 401 });

  const productResult = await request('/api/products', { method: 'POST', token: admin, expected: 201, body: { name: `E2E Coffee ${unique}`, price: 50000, stock: 5 } });
  const productId = productResult.data.id as string;
  testProductId = productId;
  await request(`/api/products/${productId}`, { method: 'PATCH', token: admin, body: { price: 51000, stock: 5 } });

  const manualOrderResult = await request('/api/orders', { method: 'POST', token: customer, expected: 201, body: { shippingAddress: 'E2E address', paymentMethod: 'MANUAL_TRANSFER', items: [{ productId, quantity: 1 }] } });
  const manualOrder = manualOrderResult.data;
  testOrderIds.push(manualOrder.id);
  const reduced = await request(`/api/products/${productId}`);
  if (reduced.data.stock !== 4) throw new Error('Checkout did not reduce stock');
  await request(`/api/payments/${manualOrder.id}/proof`, { method: 'POST', token: customer, body: { proofImageUrl: 'https://example.test/proof.jpg' } });
  await request(`/api/payments/${manualOrder.id}/verify`, { method: 'PATCH', token: admin, body: { action: 'APPROVE' } });
  await request(`/api/orders/${manualOrder.id}/status`, { method: 'PATCH', token: admin, body: { status: 'PROCESSING' } });
  await request(`/api/orders/${manualOrder.id}/status`, { method: 'PATCH', token: admin, body: { status: 'READY_TO_SHIP' } });
  await request(`/api/orders/${manualOrder.id}/ship`, { method: 'POST', token: admin, body: { courierName: 'E2E Courier' } });
  await request(`/api/orders/${manualOrder.id}/complete`, { method: 'PATCH', token: customer });

  const uploadOrderResult = await request('/api/orders', { method: 'POST', token: customer, expected: 201, body: { shippingAddress: 'E2E upload address', paymentMethod: 'MANUAL_TRANSFER', items: [{ productId, quantity: 1 }] } });
  const uploadOrder = uploadOrderResult.data;
  testOrderIds.push(uploadOrder.id);
  const formData = new FormData();
  formData.append('proof', new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: 'image/jpeg' }), 'proof.jpg');
  const uploadResponse = await fetch(`${baseUrl}/api/orders/${uploadOrder.id}/payment`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${customer}` },
    body: formData,
  });
  const uploadResult = await uploadResponse.json() as { data?: { id?: string; status?: string; proofImageUrl?: string }; message?: string };
  if (uploadResponse.status !== 200) throw new Error(`Multipart proof upload: expected 200, got ${uploadResponse.status} (${uploadResult.message ?? 'no message'})`);
  if (uploadResult.data?.status !== 'WAITING_VERIFICATION' || !uploadResult.data.proofImageUrl?.startsWith('uploads/')) throw new Error('Multipart proof was not stored or payment did not enter verification');
  uploadedProofLocation = uploadResult.data.proofImageUrl;

  for (const paymentIdOrOrderId of [uploadResult.data.id, uploadOrder.id]) {
    const proofResponse = await fetch(`${baseUrl}/api/admin/payments/${paymentIdOrOrderId}/proof`, { headers: { Authorization: `Bearer ${admin}` } });
    if (proofResponse.status !== 200 || !proofResponse.headers.get('content-type')?.startsWith('image/jpeg')) throw new Error(`Admin proof retrieval failed for ${paymentIdOrOrderId}`);
    const imageBytes = await proofResponse.arrayBuffer();
    if (imageBytes.byteLength !== 4) throw new Error('Admin proof retrieval returned unexpected file contents');
  }

  const gatewayOrder = await request('/api/orders', { method: 'POST', token: customer, expected: 201, body: { shippingAddress: 'E2E address', paymentMethod: 'GATEWAY', items: [{ productId, quantity: 1 }] } });
  testOrderIds.push(gatewayOrder.data.id);
  await request(`/api/payments/${gatewayOrder.data.id}/gateway-callback`, { method: 'POST', token: customer });
  await request('/api/orders', { method: 'POST', token: customer, expected: 400, body: { shippingAddress: 'E2E address', paymentMethod: 'GATEWAY', items: [{ productId, quantity: 999 }] } });
  await request(`/api/products/${productId}`, { method: 'PATCH', token: admin, body: { stock: 0 } });
  await request('/api/orders', { method: 'POST', token: customer, expected: 400, body: { shippingAddress: 'E2E address', paymentMethod: 'GATEWAY', items: [{ productId, quantity: 1 }] } });
  await request(`/api/products/${productId}/archive`, { method: 'PATCH', token: admin });
  console.log('PASS: health, auth/reset, catalog, products, multipart proof upload/retrieval, manual and gateway payments, orders, authorization and stock validation');
}

run()
  .catch((error: unknown) => {
    console.error('FAIL:', error instanceof Error ? error.message : 'unknown error');
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      if (testOrderIds.length) await prisma.order.deleteMany({ where: { id: { in: testOrderIds } } });
      if (testProductId) await prisma.product.deleteMany({ where: { id: testProductId } });
      await prisma.user.deleteMany({ where: { email: registeredEmail } });
    } catch (error) {
      console.error('Cleanup warning: test records may remain');
      process.exitCode = 1;
    } finally {
      if (uploadedProofLocation) await fs.unlink(path.resolve(process.cwd(), uploadedProofLocation)).catch(() => undefined);
      await prisma.$disconnect();
      await pool.end();
    }
  });
