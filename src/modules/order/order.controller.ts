import { Request, Response, NextFunction } from 'express';
import { OrderService } from './order.service';

export class OrderController {
  static async createWalkInOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const orderData = await OrderService.createWalkInOrder(req.body);
      res.status(201).json({ success: true, data: orderData, message: 'Walk-in order created successfully' });
    } catch (error: any) {
      next(error);
    }
  }

  static async getOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;

      const result = await OrderService.getOrders(page, limit, startDate, endDate);
      res.status(200).json({ 
        success: true, 
        data: { 
          orders: result.orders, 
          pagination: {
            page, 
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit)
          }
        } 
      });
    } catch (error: any) {
      next(error);
    }
  }

  static async updateOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const orderId = req.params.id as string;
      const updatedOrder = await OrderService.updateOrder(orderId, req.body);
      res.status(200).json({ success: true, data: updatedOrder, message: 'Order updated successfully' });
    } catch (error: any) {
      next(error);
    }
  }

  static async deleteOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const orderId = req.params.id as string;
      await OrderService.deleteOrder(orderId);
      res.status(200).json({ success: true, message: 'Order deleted successfully' });
    } catch (error: any) {
      next(error);
    }
  }
}
