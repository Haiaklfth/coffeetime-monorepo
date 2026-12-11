import type { Product } from '../../generated/prisma/client';
import type { CreateProductDTO, UpdateProductDTO, IProductRepository } from './product.interface';
import prisma from '../../config/database';

export class ProductRepository implements IProductRepository {
  async findAllActive(): Promise<Product[]> {
    return prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll(): Promise<Product[]> {
    return prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Product | null> {
    return prisma.product.findUnique({ where: { id } });
  }

  async create(data: CreateProductDTO): Promise<Product> {
    return prisma.product.create({ data });
  }

  async update(id: string, data: UpdateProductDTO): Promise<Product> {
    return prisma.product.update({ where: { id }, data });
  }

  async archive(id: string): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data: { isActive: false, archivedAt: new Date() },
    });
  }
}