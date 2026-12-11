import type { Product } from '../../generated/prisma/client';

export interface CreateProductDTO {
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  stock?: number;
}

export interface UpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  stock?: number;
}

export interface IProductRepository {
  findAllActive(): Promise<Product[]>;
  findAll(): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  create(data: CreateProductDTO): Promise<Product>;
  update(id: string, data: UpdateProductDTO): Promise<Product>;
  archive(id: string): Promise<Product>;
}