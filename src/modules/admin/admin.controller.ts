import { Request, Response, NextFunction } from 'express';
import prisma from '../../config/db';

export class AdminController {
  static async getDashboardStats(req: Request, res: Response, next: NextFunction) {
    try {
      const now = new Date();
      const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

      // Customers
      const customersCount = await prisma.user.count({ where: { role: 'customer' } });
      const customersLastMonth = await prisma.user.count({ where: { role: 'customer', created_at: { lte: endOfLastMonth } } });
      const customersChange = customersLastMonth === 0 ? (customersCount > 0 ? 100 : 0) : ((customersCount - customersLastMonth) / customersLastMonth) * 100;

      // Orders
      const ordersCount = await prisma.order.count();
      const ordersThisMonth = await prisma.order.count({ where: { created_at: { gte: startOfThisMonth } } });
      const ordersLastMonth = await prisma.order.count({ where: { created_at: { gte: startOfLastMonth, lte: endOfLastMonth } } });
      const ordersChange = ordersLastMonth === 0 ? (ordersThisMonth > 0 ? 100 : 0) : ((ordersThisMonth - ordersLastMonth) / ordersLastMonth) * 100;
      
      // Revenue
      const allOrders = await prisma.order.findMany({ where: { pay_status: 'completed' }, select: { total_price: true, created_at: true } });
      const revenue = allOrders.reduce((sum, order) => sum + Number(order.total_price), 0);
      
      const revThis = allOrders.filter(o => o.created_at >= startOfThisMonth).reduce((sum, order) => sum + Number(order.total_price), 0);
      const revLast = allOrders.filter(o => o.created_at >= startOfLastMonth && o.created_at <= endOfLastMonth).reduce((sum, order) => sum + Number(order.total_price), 0);
      const revenueChange = revLast === 0 ? (revThis > 0 ? 100 : 0) : ((revThis - revLast) / revLast) * 100;
      
      const remindersCount = await prisma.reminderLog.count({ where: { status: 'scheduled' } });

      const { startDate, endDate } = req.query;
      let dateFilter: any = undefined;
      if (startDate || endDate) {
        dateFilter = {};
        if (startDate) dateFilter.gte = new Date(startDate as string);
        if (endDate) {
          const end = new Date(endDate as string);
          end.setHours(23, 59, 59, 999);
          dateFilter.lte = end;
        }
      }

      const recentOrders = await prisma.order.findMany({
        where: dateFilter ? { created_at: dateFilter } : undefined,
        take: dateFilter ? undefined : 10,
        orderBy: { created_at: 'desc' },
        include: { 
          user: true,
          order_items: {
            select: {
              id: true,
              custom_frame_name: true,
              glass_type: true,
              unit_price: true,
              quantity: true,
              product: { select: { name: true, image_url: true } }
            }
          },
          eye_prescriptions: true
        }
      });

      res.status(200).json({
        success: true,
        data: {
          stats: {
            customers: customersCount,
            orders: ordersCount,
            revenue: revenue,
            pendingReminders: remindersCount,
            changes: {
              customers: customersChange >= 0 ? `+${customersChange.toFixed(2)}%` : `${customersChange.toFixed(2)}%`,
              orders: ordersChange >= 0 ? `+${ordersChange.toFixed(2)}%` : `${ordersChange.toFixed(2)}%`,
              revenue: revenueChange >= 0 ? `+${revenueChange.toFixed(2)}%` : `${revenueChange.toFixed(2)}%`,
              pendingReminders: '+0.00%'
            }
          },
            recentOrders: recentOrders.map(o => ({
              id: o.id.toString(),
              customerName: o.user.name,
              type: o.ord_type,
              amount: o.total_price.toString(),
              status: o.status,
              created_at: o.created_at,
              pay_method: o.pay_method,
              pay_status: o.pay_status,
              frame_price: o.frame_price.toString(),
              glass_price: o.glass_price.toString(),
              discount: o.discount?.toString() || '0',
              order_items: o.order_items.map(item => ({
                id: item.id.toString(),
                custom_frame_name: item.custom_frame_name,
                glass_type: item.glass_type,
                unit_price: item.unit_price.toString(),
                quantity: item.quantity,
                product_name: item.product?.name,
                product_image: item.product?.image_url
              })),
              eye_prescriptions: o.eye_prescriptions.map(ep => ({
                id: ep.id.toString(),
                od_sphere: ep.od_sphere?.toString(),
                od_cylinder: ep.od_cylinder?.toString(),
                od_axis: ep.od_axis,
                od_add: ep.od_add?.toString(),
                od_pd: ep.od_pd?.toString(),
                os_sphere: ep.os_sphere?.toString(),
                os_cylinder: ep.os_cylinder?.toString(),
                os_axis: ep.os_axis,
                os_add: ep.os_add?.toString(),
                os_pd: ep.os_pd?.toString(),
                prescription_date: ep.prescription_date
              }))
            }))
        }
      });
    } catch (error: any) {
      next(error);
    }
  }

  static async getCustomers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;

      const skip = (page - 1) * limit;

      const whereClause: any = { role: 'customer' };
      if (search) {
        whereClause.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { mobile: { contains: search } },
          { email: { contains: search, mode: 'insensitive' } }
        ];
      }

      const total = await prisma.user.count({ where: whereClause });

      const customers = await prisma.user.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          orders: {
            select: { 
              id: true, 
              total_price: true, 
              created_at: true, 
              status: true, 
              ord_type: true,
              pay_method: true,
              pay_status: true,
              frame_price: true,
              glass_price: true,
              discount: true,
              order_items: {
                select: {
                  id: true,
                  custom_frame_name: true,
                  glass_type: true,
                  unit_price: true,
                  quantity: true,
                  product: { select: { name: true, image_url: true } }
                }
              },
              eye_prescriptions: true
            },
            orderBy: { created_at: 'desc' }
          }
        }
      });
      res.status(200).json({
        success: true,
        data: {
          customers: customers.map(c => ({
          id: c.id.toString(),
          name: c.name,
          email: c.email,
          mobile: c.mobile,
          cust_type: c.cust_type,
          created_at: c.created_at,
          total_spent: c.orders.reduce((sum, o) => sum + Number(o.total_price), 0),
          orders_count: c.orders.length,
          orders: c.orders.map(o => ({
            id: o.id.toString(),
            total_price: o.total_price.toString(),
            created_at: o.created_at,
            status: o.status,
            ord_type: o.ord_type,
            pay_method: o.pay_method,
            pay_status: o.pay_status,
            frame_price: o.frame_price.toString(),
            glass_price: o.glass_price.toString(),
            discount: o.discount?.toString() || '0',
            order_items: o.order_items.map(item => ({
              id: item.id.toString(),
              custom_frame_name: item.custom_frame_name,
              glass_type: item.glass_type,
              unit_price: item.unit_price.toString(),
              quantity: item.quantity,
              product_name: item.product?.name,
              product_image: item.product?.image_url
            })),
            eye_prescriptions: o.eye_prescriptions.map(ep => ({
              id: ep.id.toString(),
              od_sphere: ep.od_sphere?.toString(),
              od_cylinder: ep.od_cylinder?.toString(),
              od_axis: ep.od_axis,
              od_add: ep.od_add?.toString(),
              od_pd: ep.od_pd?.toString(),
              os_sphere: ep.os_sphere?.toString(),
              os_cylinder: ep.os_cylinder?.toString(),
              os_axis: ep.os_axis,
              os_add: ep.os_add?.toString(),
              os_pd: ep.os_pd?.toString(),
              prescription_date: ep.prescription_date
            }))
          }))
        })),
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
        }
      });
    } catch (error: any) {
      next(error);
    }
  }
}
