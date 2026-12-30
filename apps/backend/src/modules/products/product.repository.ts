import type { Product, ProductVariant } from '../../generated/prisma/client';
import type {
  CreateProductDTO,
  CreateReviewDTO,
  IProductRepository,
  ProductWithMeta,
  ReviewWithUser,
  UpdateProductDTO,
} from './product.interface';
import prisma from '../../config/database';

function roundRating(avg: number | null): number | null {
  if (avg === null) return null;
  return Math.round(avg * 10) / 10;
}

async function attachRatingMeta(
  products: Array<Product & { variants: ProductVariant[] }>,
): Promise<ProductWithMeta[]> {
  if (products.length === 0) return [];
  const ids = products.map((p) => p.id);
  const stats = await prisma.productReview.groupBy({
    by: ['productId'],
    where: { productId: { in: ids } },
    _avg: { rating: true },
    _count: { _all: true },
  });

  const statsMap = new Map<string, { averageRating: number | null; reviewCount: number }>();
  for (const row of stats) {
    statsMap.set(row.productId, {
      averageRating: roundRating(row._avg.rating),
      reviewCount: row._count._all,
    });
  }

  return products.map((p) => {
    const meta = statsMap.get(p.id);
    return {
      ...p,
      averageRating: meta?.averageRating ?? null,
      reviewCount: meta?.reviewCount ?? 0,
    };
  });
}

export class ProductRepository implements IProductRepository {
  async findAllActive(): Promise<ProductWithMeta[]> {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      include: {
        variants: {
          where: { isActive: true },
          orderBy: { weightGram: 'asc' },
        },
      },
    });
    return attachRatingMeta(products);
  }

  async findAll(): Promise<ProductWithMeta[]> {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        variants: {
          orderBy: { weightGram: 'asc' },
        },
      },
    });
    return attachRatingMeta(products);
  }

  async findById(id: string, includeInactiveVariants = false): Promise<ProductWithMeta | null> {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        variants: includeInactiveVariants
          ? { orderBy: { weightGram: 'asc' } }
          : { where: { isActive: true }, orderBy: { weightGram: 'asc' } },
      },
    });
    if (!product) return null;
    const [withMeta] = await attachRatingMeta([product]);
    return withMeta;
  }

  async create(data: CreateProductDTO): Promise<ProductWithMeta> {
    const variantInputs =
      data.variants && data.variants.length > 0
        ? data.variants
        : [
            {
              weightGram: 200,
              price: data.price,
              stock: data.stock ?? 0,
              isActive: true,
            },
          ];

    const primaryVariant =
      variantInputs.find((v) => v.weightGram === 200) ?? variantInputs[0];

    const created = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: primaryVariant.price,
        imageUrl: data.imageUrl,
        stock: primaryVariant.stock,
        variants: {
          create: variantInputs.map((v) => ({
            weightGram: v.weightGram,
            price: v.price,
            stock: v.stock,
            isActive: v.isActive ?? true,
          })),
        },
      },
      include: {
        variants: { orderBy: { weightGram: 'asc' } },
      },
    });

    const [withMeta] = await attachRatingMeta([created]);
    return withMeta;
  }

  async update(id: string, data: UpdateProductDTO): Promise<ProductWithMeta> {
    const updated = await prisma.$transaction(async (tx) => {
      if (data.variants && data.variants.length > 0) {
        for (const v of data.variants) {
          await tx.productVariant.upsert({
            where: {
              productId_weightGram: {
                productId: id,
                weightGram: v.weightGram,
              },
            },
            update: {
              price: v.price,
              stock: v.stock,
              isActive: v.isActive ?? true,
            },
            create: {
              productId: id,
              weightGram: v.weightGram,
              price: v.price,
              stock: v.stock,
              isActive: v.isActive ?? true,
            },
          });
        }
      }

      const primaryVariant =
        data.variants?.find((v) => v.weightGram === 200) ?? data.variants?.[0];

      return tx.product.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.description !== undefined ? { description: data.description } : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
          ...(data.price !== undefined
            ? { price: data.price }
            : primaryVariant
              ? { price: primaryVariant.price }
              : {}),
          ...(data.stock !== undefined
            ? { stock: data.stock }
            : primaryVariant
              ? { stock: primaryVariant.stock }
              : {}),
        },
        include: {
          variants: { orderBy: { weightGram: 'asc' } },
        },
      });
    });

    const [withMeta] = await attachRatingMeta([updated]);
    return withMeta;
  }

  async archive(id: string): Promise<ProductWithMeta> {
    const updated = await prisma.product.update({
      where: { id },
      data: { isActive: false, archivedAt: new Date() },
      include: { variants: { orderBy: { weightGram: 'asc' } } },
    });
    const [withMeta] = await attachRatingMeta([updated]);
    return withMeta;
  }

  async restore(id: string): Promise<ProductWithMeta> {
    const updated = await prisma.product.update({
      where: { id },
      data: { isActive: true, archivedAt: null },
      include: { variants: { orderBy: { weightGram: 'asc' } } },
    });
    const [withMeta] = await attachRatingMeta([updated]);
    return withMeta;
  }

  async findReviewsByProductId(productId: string) {
    const [reviews, agg] = await Promise.all([
      prisma.productReview.findMany({
        where: { productId },
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true } },
        },
      }),
      prisma.productReview.aggregate({
        where: { productId },
        _avg: { rating: true },
        _count: { _all: true },
      }),
    ]);

    return {
      reviews,
      averageRating: roundRating(agg._avg.rating),
      reviewCount: agg._count._all,
    };
  }

  async findReviewByProductAndUser(
    productId: string,
    userId: string,
  ): Promise<ReviewWithUser | null> {
    return prisma.productReview.findUnique({
      where: {
        productId_userId: {
          productId,
          userId,
        },
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });
  }

  async findEligibleCompletedOrderId(
    productId: string,
    userId: string,
    orderId?: string,
  ): Promise<string | null> {
    const order = await prisma.order.findFirst({
      where: {
        ...(orderId ? { id: orderId } : {}),
        userId,
        status: 'COMPLETED',
        items: {
          some: { productId },
        },
      },
      orderBy: { updatedAt: 'desc' },
      select: { id: true },
    });
    return order?.id ?? null;
  }

  async createReview(data: CreateReviewDTO): Promise<ReviewWithUser> {
    return prisma.productReview.create({
      data: {
        productId: data.productId,
        userId: data.userId,
        orderId: data.orderId,
        rating: data.rating,
        comment: data.comment,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });
  }
}
