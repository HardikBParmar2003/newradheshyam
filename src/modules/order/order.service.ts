import prisma from '../../config/db';

export class OrderService {
  static async createWalkInOrder(data: any) {
    const { user, order, order_items, prescription } = data;

    // Prisma Transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check or Create User
      let existingUser = await tx.user.findFirst({
        where: {
          OR: [
            { mobile: user.mobile },
            ...(user.email ? [{ email: user.email }] : [])
          ]
        }
      });

      if (!existingUser) {
        existingUser = await tx.user.create({
          data: {
            name: user.name,
            email: user.email || null,
            mobile: user.mobile,
            role: 'customer',
            cust_type: 'walk_in'
          }
        });
      }

      // Calculate reminder date
      const reminderDate = new Date();
      const reminderMonths = parseInt(order.reminder_months) || 12;
      reminderDate.setMonth(reminderDate.getMonth() + reminderMonths);

      // Helper: parse to float or return undefined
      const toDecimal = (val: any) => {
        if (val === undefined || val === null || val === '') return undefined;
        const parsed = parseFloat(val);
        return isNaN(parsed) ? undefined : parsed;
      };
      const toInt = (val: any) => {
        if (val === undefined || val === null || val === '') return undefined;
        const parsed = parseInt(val, 10);
        return isNaN(parsed) ? undefined : parsed;
      };

      // 2. Create Order with Nested OrderItems and EyePrescription
      const newOrder = await tx.order.create({
        data: {
          user_id: existingUser.id,
          ord_type: 'walk_in',
          status: order.status || 'completed',
          frame_price: parseFloat(order.frame_price) || 0,
          glass_price: parseFloat(order.glass_price) || 0,
          discount: parseFloat(order.discount) || 0,
          total_price: parseFloat(order.total_price),
          pay_status: order.pay_status || 'completed',
          pay_method: order.payment_method,
          reminder_months: reminderMonths,
          reminder_date: reminderDate,
          
          order_items: {
            create: order_items.map((item: any) => ({
              product_id: item.product_id ? BigInt(item.product_id) : undefined,
              quantity: parseInt(item.quantity) || 1,
              unit_price: parseFloat(item.unit_price),
              custom_frame_name: item.custom_frame_name,
              glass_type: item.glass_type
            }))
          },
          
          eye_prescriptions: prescription && Object.keys(prescription).length > 0 ? {
            create: {
              user_id: existingUser.id,
              od_sphere: toDecimal(prescription.od_sphere),
              od_cylinder: toDecimal(prescription.od_cylinder),
              od_axis: toInt(prescription.od_axis),
              od_add: toDecimal(prescription.od_add),
              od_pd: toDecimal(prescription.od_pd),
              os_sphere: toDecimal(prescription.os_sphere),
              os_cylinder: toDecimal(prescription.os_cylinder),
              os_axis: toInt(prescription.os_axis),
              os_add: toDecimal(prescription.os_add),
              os_pd: toDecimal(prescription.os_pd),
              notes: prescription.notes
            }
          } : undefined
        }
      });

      return { order_id: newOrder.id, user_id: existingUser.id };
    });

    return result;
  }

  static async getOrders(page: number = 1, limit: number = 10, startDate?: string, endDate?: string) {
    const offset = (page - 1) * limit;
    
    const whereClause: any = {};
    if (startDate || endDate) {
      whereClause.created_at = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        whereClause.created_at.gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        whereClause.created_at.lte = end;
      }
    }

    const [total, orders] = await prisma.$transaction([
      prisma.order.count({ where: whereClause }),
      prisma.order.findMany({
        where: whereClause,
        skip: offset,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          user: {
            select: { name: true, mobile: true }
          },
          order_items: {
            include: { product: true }
          },
          eye_prescriptions: true
        }
      })
    ]);

    return {
      orders: orders.map(o => ({
        ...o,
        customer_name: o.user.name,
        customer_mobile: o.user.mobile
      })),
      total
    };
  }

  static async updateOrder(id: string, data: any) {
    const orderId = BigInt(id);
    
    const updateData: any = {};
    if (data.status !== undefined) updateData.status = data.status;
    if (data.pay_status !== undefined) updateData.pay_status = data.pay_status;
    if (data.discount !== undefined) updateData.discount = parseFloat(data.discount);
    if (data.amount !== undefined) updateData.total_price = parseFloat(data.amount);
    if (data.frame_price !== undefined) updateData.frame_price = parseFloat(data.frame_price);
    if (data.glass_price !== undefined) updateData.glass_price = parseFloat(data.glass_price);
    
    return await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: orderId },
        data: updateData
      });

      if (data.order_items && Array.isArray(data.order_items)) {
        for (const item of data.order_items) {
          if (item.id) {
            await tx.orderItem.update({
              where: { id: BigInt(item.id) },
              data: {
                custom_frame_name: item.custom_frame_name,
                glass_type: item.glass_type,
                unit_price: item.unit_price !== undefined ? parseFloat(item.unit_price) : undefined,
                quantity: item.quantity !== undefined ? parseInt(item.quantity) : undefined
              }
            });
          }
        }
      }

      if (data.eye_prescriptions && Array.isArray(data.eye_prescriptions)) {
        for (const ep of data.eye_prescriptions) {
          const toDecimal = (val: any) => val !== undefined && val !== null && val !== '' ? parseFloat(val) : null;
          const toInt = (val: any) => val !== undefined && val !== null && val !== '' ? parseInt(val, 10) : null;

          if (ep.id) {
            await tx.eyePrescription.update({
              where: { id: BigInt(ep.id) },
              data: {
                od_sphere: toDecimal(ep.od_sphere),
                od_cylinder: toDecimal(ep.od_cylinder),
                od_axis: toInt(ep.od_axis),
                od_add: toDecimal(ep.od_add),
                od_pd: toDecimal(ep.od_pd),
                os_sphere: toDecimal(ep.os_sphere),
                os_cylinder: toDecimal(ep.os_cylinder),
                os_axis: toInt(ep.os_axis),
                os_add: toDecimal(ep.os_add),
                os_pd: toDecimal(ep.os_pd),
                notes: ep.notes
              }
            });
          } else {
            await tx.eyePrescription.create({
              data: {
                order_id: orderId,
                user_id: order.user_id,
                od_sphere: toDecimal(ep.od_sphere),
                od_cylinder: toDecimal(ep.od_cylinder),
                od_axis: toInt(ep.od_axis),
                od_add: toDecimal(ep.od_add),
                od_pd: toDecimal(ep.od_pd),
                os_sphere: toDecimal(ep.os_sphere),
                os_cylinder: toDecimal(ep.os_cylinder),
                os_axis: toInt(ep.os_axis),
                os_add: toDecimal(ep.os_add),
                os_pd: toDecimal(ep.os_pd),
                notes: ep.notes
              }
            });
          }
        }
      }

      return order;
    });
  }

  static async deleteOrder(id: string) {
    const orderId = BigInt(id);
    return await prisma.order.delete({
      where: { id: orderId }
    });
  }
}
