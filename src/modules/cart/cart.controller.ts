import { Request, Response, NextFunction } from 'express';
import { CartService } from './cart.service';

export class CartController {
  static async getCart(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await CartService.getCart(req.user.id);
      res.status(200).json({ success: true, data: items });
    } catch (error: any) {
      next(error);
    }
  }

  static async addToCart(req: Request, res: Response, next: NextFunction) {
    try {
      const { product_id, quantity } = req.body;
      const item = await CartService.addToCart(req.user.id, product_id, quantity);
      res.status(201).json({ success: true, data: item, message: 'Added to cart' });
    } catch (error: any) {
      next(error);
    }
  }

  static async updateQuantity(req: Request, res: Response, next: NextFunction) {
    try {
      const { quantity } = req.body;
      const item = await CartService.updateQuantity(req.user.id, (req.params.id as string), quantity);
      res.status(200).json({ success: true, data: item, message: 'Cart updated' });
    } catch (error: any) {
      next(error);
    }
  }

  static async removeItem(req: Request, res: Response, next: NextFunction) {
    try {
      await CartService.removeItem(req.user.id, (req.params.id as string));
      res.status(200).json({ success: true, message: 'Item removed from cart' });
    } catch (error: any) {
      next(error);
    }
  }

  static async clearCart(req: Request, res: Response, next: NextFunction) {
    try {
      await CartService.clearCart(req.user.id);
      res.status(200).json({ success: true, message: 'Cart cleared' });
    } catch (error: any) {
      next(error);
    }
  }
}
