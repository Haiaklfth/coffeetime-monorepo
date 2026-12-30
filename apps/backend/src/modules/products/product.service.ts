import {
  ALLOWED_WEIGHT_GRAMS,
  type CreateProductDTO,
  type IProductRepository,
  type ProductVariantInput,
  type UpdateProductDTO,
} from './product.interface';
import { AppError } from '../../core/errors/AppError';

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

function validateVariants(variants: ProductVariantInput[]) {
  if (!Array.isArray(variants) || variants.length === 0) {
    throw new AppError('Daftar varian tidak boleh kosong', 400);
  }
  const seen = new Set<number>();
  for (const v of variants) {
    if (
      !v ||
      !Number.isInteger(v.weightGram) ||
      !ALLOWED_WEIGHT_GRAMS.includes(v.weightGram as (typeof ALLOWED_WEIGHT_GRAMS)[number])
    ) {
      throw new AppError('Gramasi varian hanya boleh 200, 500, atau 1000 gram', 400);
    }
    if (seen.has(v.weightGram)) {
      throw new AppError(`Duplikasi varian ${v.weightGram}g tidak diperbolehkan`, 400);
    }
    seen.add(v.weightGram);
    if (!Number.isInteger(v.price) || v.price < 0) {
      throw new AppError(`Harga varian ${v.weightGram}g harus bilangan bulat tidak negatif`, 400);
    }
    if (!Number.isInteger(v.stock) || v.stock < 0) {
      throw new AppError(`Stok varian ${v.weightGram}g harus bilangan bulat tidak negatif`, 400);
    }
    if (v.isActive !== undefined && typeof v.isActive !== 'boolean') {
      throw new AppError(`Status aktif varian ${v.weightGram}g tidak valid`, 400);
    }
  }
}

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
    const product = await this.productRepository.findById(id, false);
    if (!product) throw new AppError('Produk tidak ditemukan', 404);
    return product;
  }

  async createProduct(dto: CreateProductDTO) {
    if (dto.variants !== undefined) {
      validateVariants(dto.variants);
    } else {
      if (!Number.isInteger(dto.price) || dto.price <= 0) {
        throw new AppError('Harga produk harus bilangan bulat positif', 400);
      }
      if (dto.stock !== undefined && (!Number.isInteger(dto.stock) || dto.stock < 0)) {
        throw new AppError('Stok produk harus bilangan bulat non-negatif', 400);
      }
    }
    return this.productRepository.create(dto);
  }

  async updateProduct(id: string, dto: UpdateProductDTO) {
    if (!isUuid(id)) throw new AppError('ID produk tidak valid', 400);
    const existing = await this.productRepository.findById(id, true);
    if (!existing) throw new AppError('Produk tidak ditemukan', 404);

    if (dto.variants !== undefined) {
      validateVariants(dto.variants);
    }
    if (dto.price !== undefined && (!Number.isInteger(dto.price) || dto.price <= 0)) {
      throw new AppError('Harga produk harus bilangan bulat positif', 400);
    }
    if (dto.stock !== undefined && (!Number.isInteger(dto.stock) || dto.stock < 0)) {
      throw new AppError('Stok produk harus bilangan bulat non-negatif', 400);
    }
    return this.productRepository.update(id, dto);
  }

  async archiveProduct(id: string) {
    if (!isUuid(id)) throw new AppError('ID produk tidak valid', 400);
    const existing = await this.productRepository.findById(id, true);
    if (!existing) throw new AppError('Produk tidak ditemukan', 404);
    if (!existing.isActive) throw new AppError('Produk sudah diarsipkan sebelumnya', 400);
    return this.productRepository.archive(id);
  }

  async restoreProduct(id: string) {
    if (!isUuid(id)) throw new AppError('ID produk tidak valid', 400);
    const existing = await this.productRepository.findById(id, true);
    if (!existing) throw new AppError('Produk tidak ditemukan', 404);
    if (existing.isActive) throw new AppError('Produk sudah aktif sebelumnya', 400);
    return this.productRepository.restore(id);
  }

  async getProductReviews(productId: string, requester?: { userId: string; role: string }) {
    if (!isUuid(productId)) throw new AppError('ID produk tidak valid', 400);
    const existing = await this.productRepository.findById(productId, true);
    if (!existing) throw new AppError('Produk tidak ditemukan', 404);

    const data = await this.productRepository.findReviewsByProductId(productId);

    let canReview = false;
    let eligibleOrderId: string | null = null;
    let hasReviewed = false;

    if (requester && requester.role === 'CUSTOMER') {
      const userReview = await this.productRepository.findReviewByProductAndUser(
        productId,
        requester.userId,
      );
      if (userReview) {
        hasReviewed = true;
      } else {
        eligibleOrderId = await this.productRepository.findEligibleCompletedOrderId(
          productId,
          requester.userId,
        );
        canReview = eligibleOrderId !== null;
      }
    }

    return {
      ...data,
      canReview,
      eligibleOrderId,
      hasReviewed,
    };
  }

  async createProductReview(
    productId: string,
    userId: string,
    role: string,
    payload: { rating: number; comment?: string; orderId?: string },
  ) {
    if (role !== 'CUSTOMER') {
      throw new AppError('Hanya customer yang dapat memberikan ulasan', 403);
    }
    if (!isUuid(productId)) throw new AppError('ID produk tidak valid', 400);
    if (!Number.isInteger(payload.rating) || payload.rating < 1 || payload.rating > 5) {
      throw new AppError('Rating harus berupa bilangan bulat 1 sampai 5', 400);
    }
    if (payload.orderId !== undefined && !isUuid(payload.orderId)) {
      throw new AppError('ID pesanan tidak valid', 400);
    }

    const existingProduct = await this.productRepository.findById(productId, true);
    if (!existingProduct) throw new AppError('Produk tidak ditemukan', 404);

    const existingReview = await this.productRepository.findReviewByProductAndUser(
      productId,
      userId,
    );
    if (existingReview) {
      throw new AppError('Anda sudah memberikan ulasan untuk produk ini', 409);
    }

    const eligibleOrderId = await this.productRepository.findEligibleCompletedOrderId(
      productId,
      userId,
      payload.orderId,
    );
    if (!eligibleOrderId) {
      throw new AppError(
        'Anda hanya dapat mengulas produk dari pesanan Anda yang sudah berstatus COMPLETED',
        403,
      );
    }

    const review = await this.productRepository.createReview({
      productId,
      userId,
      orderId: eligibleOrderId,
      rating: payload.rating,
      comment: payload.comment?.trim() || undefined,
    });

    const updatedStats = await this.productRepository.findReviewsByProductId(productId);
    return {
      review,
      averageRating: updatedStats.averageRating,
      reviewCount: updatedStats.reviewCount,
    };
  }
}
