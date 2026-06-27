import prisma from '../../config/db';

export class ReminderService {
  static async getDueReminders() {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const orders = await prisma.order.findMany({
      where: {
        reminder_date: { lte: today },
        reminder_sent: false
      },
      include: {
        user: { select: { name: true, mobile: true, email: true } }
      }
    });

    return orders.map(o => ({
      order_id: o.id,
      user_id: o.user_id,
      reminder_date: o.reminder_date,
      order_date: o.created_at,
      name: o.user.name,
      mobile: o.user.mobile,
      email: o.user.email
    }));
  }

  static async markReminderSent(orderId: string) {
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: BigInt(orderId) },
        data: { reminder_sent: true },
        select: { user_id: true, reminder_date: true }
      });

      if (!order) throw new Error('Order not found');

      const msg = `Reminder sent for order ${orderId} scheduled on ${order.reminder_date}`;
      
      await tx.reminderLog.create({
        data: {
          user_id: order.user_id,
          order_id: BigInt(orderId),
          scheduled_date: order.reminder_date,
          sent_date: new Date(),
          status: 'sent',
          message_content: msg
        }
      });

      return true;
    });

    return result;
  }
}
