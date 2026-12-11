import type { CreateProductDTO, UpdateProductDTO, IProductRepository } from './product.interface';
import { AppError } from '../../core/errors/AppError';

export class ProductService {
  constructor(private readonly productRepository: IProductRepository) {}

  async getCustomerCatalog() {
    return this.productRepository.findAllActive();
  }

  async getAdminProducts() {
    return this.productRepository.findAll();
  }

  async getProductDetail(id: string) {
    if (!isUuid(id)) throw new AppError('ID produk tidak valid', 400);
    const product = await this.productRepository.findById(id);
    if (!product) throw new AppError('Produk tidak ditemukan', 404);
    return product;
  }

  async createProduct(dto: CreateProductDTO) {
    if (!Number.isInteger(dto.price) || dto.price <= 0) throw new AppError('Harga produk harus bilangan bulat positif', 400);
    if (dto.stock !== undefined && (!Number.isInteger(dto.stock) || dto.stock < 0)) throw new AppError('Stok produk harus bilangan bulat non-negatif', 400);
    return this.productRepository.create(dto);
  }

  async updateProduct(id: string, dto: UpdateProductDTO) {
    if (!isUuid(id)) throw new AppError('ID produk tidak valid', 400);
    const existing = await this.productRepository.findById(id);
    if (!existing) throw new AppError('Produk tidak ditemukan', 404);
    if (dto.price !== undefined && (!Number.isInteger(dto.price) || dto.price <= 0)) throw new AppError('Harga produk harus bilangan bulat positif', 400);
    if (dto.stock !== undefined && (!Number.isInteger(dto.stock) || dto.stock < 0)) throw new AppError('Stok produk harus bilangan bulat non-negatif', 400);
    return this.productRepository.update(id, dto);
  }

  async archiveProduct(id: string) {
    if (!isUuid(id)) throw new AppError('ID produk tidak valid', 400);
    const existing = await this.productRepository.findById(id);
    if (!existing) throw new AppError('Produk tidak ditemukan', 404);
    if (!existing.isActive) throw new AppError('Produk sudah diarsipkan sebelumnya', 400);
    return this.productRepository.archive(id);
  }
}

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
