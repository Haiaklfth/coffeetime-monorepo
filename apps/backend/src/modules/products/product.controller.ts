import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ProductService } from './product.service';
import { AppError } from '../../core/errors/AppError';
import type { AuthPayload, AuthRequest } from '../../core/middlewares/auth.middleware';
import type { ProductVariantInput } from './product.interface';

function parseOptionalVariants(raw: unknown): ProductVariantInput[] | undefined {
  if (raw === undefined) return undefined;
  if (!Array.isArray(raw)) {
    throw new AppError('Format varian harus berupa array', 400);
  }
  return raw.map((item: any) => ({
    weightGram: Number(item?.weightGram),
    price: Number(item?.price),
    stock: Number(item?.stock),
    ...(item?.isActive !== undefined ? { isActive: item.isActive } : {}),
  }));
}

function tryReadOptionalUser(req: Request): AuthPayload | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  try {
    const token = authHeader.split(' ')[1];
    return jwt.verify(token, process.env.JWT_SECRET as string) as AuthPayload;
  } catch {
    return undefined;
  }
}

export class ProductController {
  constructor(private readonly productService: ProductService) {}

  getCatalog = async (_req: Request, res: Response): Promise<void> => {
    const products = await this.productService.getCustomerCatalog();
    res.status(200).json({ success: true, data: products });
  };

  getAllForAdmin = async (_req: Request, res: Response): Promise<void> => {
    const products = await this.productService.getAdminProducts();
    res.status(200).json({ success: true, data: products });
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const product = await this.productService.getProductDetail(req.params.id as string);
    res.status(200).json({ success: true, data: product });
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const { name, description, price, imageUrl, stock, variants } = req.body ?? {};
    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError('Nama produk wajib diisi', 400);
    }

    const parsedVariants = parseOptionalVariants(variants);

    if (!parsedVariants) {
      if (price === undefined) {
        throw new AppError('Harga atau daftar varian wajib diisi', 400);
      }
      if (
        !Number.isInteger(Number(price)) ||
        Number(price) <= 0 ||
        (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0))
      ) {
        throw new AppError(
          'Harga harus bilangan bulat positif dan stok bilangan bulat non-negatif',
          400,
        );
      }
    }

    const product = await this.productService.createProduct({
      name: name.trim(),
      description,
      price: price !== undefined ? Number(price) : parsedVariants![0]?.price ?? 0,
      imageUrl,
      stock: stock !== undefined ? Number(stock) : parsedVariants![0]?.stock ?? 0,
      variants: parsedVariants,
    });

    res.status(201).json({ success: true, message: 'Produk berhasil ditambahkan', data: product });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { name, description, price, imageUrl, stock, variants } = req.body ?? {};
    if (price !== undefined && (!Number.isInteger(Number(price)) || Number(price) <= 0)) {
      throw new AppError('Harga harus bilangan bulat positif', 400);
    }
    if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) {
      throw new AppError('Stok harus bilangan bulat non-negatif', 400);
    }

    const parsedVariants = parseOptionalVariants(variants);

    const product = await this.productService.updateProduct(req.params.id as string, {
      ...(name !== undefined ? { name: typeof name === 'string' ? name.trim() : name } : {}),
      description,
      price: price !== undefined ? Number(price) : undefined,
      imageUrl,
      stock: stock !== undefined ? Number(stock) : undefined,
      variants: parsedVariants,
    });

    res.status(200).json({ success: true, message: 'Produk berhasil diperbarui', data: product });
  };

  archive = async (req: Request, res: Response): Promise<void> => {
    const product = await this.productService.archiveProduct(req.params.id as string);
    res.status(200).json({ success: true, message: 'Produk berhasil diarsipkan', data: product });
  };

  restore = async (req: Request, res: Response): Promise<void> => {
    const product = await this.productService.restoreProduct(req.params.id as string);
    res.status(200).json({ success: true, message: 'Produk berhasil dipulihkan', data: product });
  };

  getReviews = async (req: Request, res: Response): Promise<void> => {
    const optionalUser = tryReadOptionalUser(req);
    const data = await this.productService.getProductReviews(
      req.params.id as string,
      optionalUser,
    );
    res.status(200).json({ success: true, data });
  };

  createReview = async (req: AuthRequest, res: Response): Promise<void> => {
    const { rating, comment, orderId } = req.body ?? {};
    if (comment !== undefined && typeof comment !== 'string') {
      throw new AppError('Komentar harus berupa teks', 400);
    }
    const result = await this.productService.createProductReview(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
      {
        rating: Number(rating),
        comment,
        orderId,
      },
    );
    res.status(201).json({
      success: true,
      message: 'Ulasan berhasil dikirim',
      data: result,
    });
  };
}
