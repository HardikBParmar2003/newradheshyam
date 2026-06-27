import { dispatchReminder } from './src/services/whatsappDispatcher.js';
import prisma from './src/config/db.js';

async function test() {
  const order = await prisma.order.findUnique({ where: { id: 16 }, include: { user: true } });
  if (!order) {
    console.log("Order 16 not found");
    return;
  }
  const orderData = {
    ...order,
    user_name: order.user?.name,
    user_phone: order.user?.mobile,
  };
  console.log("Dispatching...");
  await dispatchReminder(orderData);
  console.log("Done");
  process.exit(0);
}

test().catch(console.error);
