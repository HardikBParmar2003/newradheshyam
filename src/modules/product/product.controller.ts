import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';

export class ProductController {
  static async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = req.query;
      const products = await ProductService.getAllProducts(filters);
      res.status(200).json({ success: true, data: { products }, message: 'Products fetched successfully' });
    } catch (error: any) {
      next(error);
    }
  }

  static async getProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.getProductById((req.params.id as string));
      res.status(200).json({ success: true, data: product });
    } catch (error: any) {
      res.status(404).json({ success: false, message: error.message });
    }
  }

  static async createProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.createProduct(req.body);
      res.status(201).json({ success: true, data: product, message: 'Product created successfully' });
    } catch (error: any) {
      next(error);
    }
  }

  static async updateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.updateProduct((req.params.id as string), req.body);
      res.status(200).json({ success: true, data: product, message: 'Product updated successfully' });
    } catch (error: any) {
      next(error);
    }
  }

  static async deleteProduct(req: Request, res: Response, next: NextFunction) {
    try {
      await ProductService.deleteProduct((req.params.id as string));
      res.status(200).json({ success: true, message: 'Product deleted successfully' });
    } catch (error: any) {
      next(error);
    }
  }
}
