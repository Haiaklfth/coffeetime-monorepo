import type { Request, Response } from 'express';
import { ProductService } from './product.service';
import { AppError } from '../../core/errors/AppError';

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
    const { name, description, price, imageUrl, stock } = req.body ?? {};
    if (typeof name !== 'string' || !name.trim() || price === undefined) {
      throw new AppError('Nama produk dan harga wajib diisi', 400);
    }
    if (!Number.isInteger(Number(price)) || Number(price) <= 0 || (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0))) throw new AppError('Harga harus bilangan bulat positif dan stok bilangan bulat non-negatif', 400);

    const product = await this.productService.createProduct({
      name,
      description,
      price: Number(price),
      imageUrl,
      stock: stock !== undefined ? Number(stock) : 0,
    });

    res.status(201).json({ success: true, message: 'Produk berhasil ditambahkan', data: product });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { name, description, price, imageUrl, stock } = req.body ?? {};
    if (price !== undefined && (!Number.isInteger(Number(price)) || Number(price) <= 0)) throw new AppError('Harga harus bilangan bulat positif', 400);
    if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) throw new AppError('Stok harus bilangan bulat non-negatif', 400);
    const product = await this.productService.updateProduct(req.params.id as string, {
      name,
      description,
      price: price !== undefined ? Number(price) : undefined,
      imageUrl,
      stock: stock !== undefined ? Number(stock) : undefined,
    });

    res.status(200).json({ success: true, message: 'Produk berhasil diperbarui', data: product });
  };

  archive = async (req: Request, res: Response): Promise<void> => {
    const product = await this.productService.archiveProduct(req.params.id as string);
    res.status(200).json({ success: true, message: 'Produk berhasil diarsipkan', data: product });
  };
}
