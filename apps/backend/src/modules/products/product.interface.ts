import type { Product, ProductVariant } from '../../generated/prisma/client';

export const ALLOWED_WEIGHT_GRAMS = [200, 500, 1000] as const;
export type AllowedWeightGram = (typeof ALLOWED_WEIGHT_GRAMS)[number];

export interface ProductVariantInput {
  weightGram: number;
  price: number;
  stock: number;
  isActive?: boolean;
}

export interface ProductWithMeta extends Product {
  variants: ProductVariant[];
  averageRating: number | null;
  reviewCount: number;
}

export interface CreateProductDTO {
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  stock?: number;
  variants?: ProductVariantInput[];
}

export interface UpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  stock?: number;
  variants?: ProductVariantInput[];
}

export interface CreateReviewDTO {
  productId: string;
  userId: string;
  orderId: string;
  rating: number;
  comment?: string;
}

export interface ReviewWithUser {
  id: string;
  productId: string;
  userId: string;
  orderId: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string;
  };
}

export interface IProductRepository {
  findAllActive(): Promise<ProductWithMeta[]>;
  findAll(): Promise<ProductWithMeta[]>;
  findById(id: string, includeInactiveVariants?: boolean): Promise<ProductWithMeta | null>;
  create(data: CreateProductDTO): Promise<ProductWithMeta>;
  update(id: string, data: UpdateProductDTO): Promise<ProductWithMeta>;
  archive(id: string): Promise<ProductWithMeta>;
  restore(id: string): Promise<ProductWithMeta>;
  findReviewsByProductId(productId: string): Promise<{
    reviews: ReviewWithUser[];
    averageRating: number | null;
    reviewCount: number;
  }>;
  findReviewByProductAndUser(productId: string, userId: string): Promise<ReviewWithUser | null>;
  findEligibleCompletedOrderId(productId: string, userId: string, orderId?: string): Promise<string | null>;
  createReview(data: CreateReviewDTO): Promise<ReviewWithUser>;
}
