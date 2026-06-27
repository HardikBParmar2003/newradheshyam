import cron from 'node-cron';
import prisma from '../config/db.js';
import { dispatchReminder } from '../services/whatsappDispatcher.js';

/** Simple async delay */
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

/**
 * Job that runs every minute and processes pending reminders.
 */
async function processDueReminders() {
  console.log('⏰ Running reminder scan –', new Date().toISOString());

  const now = new Date();
  
  const due = await prisma.order.findMany({
    where: {
      reminder_sent: false,
      reminder_date: {
        lte: now,
      },
    },
    include: {
      user: {
        select: {
          name: true,
          mobile: true,
        }
      }
    },
    orderBy: {
      reminder_date: 'asc',
    },
  });

  if (due.length === 0) {
    console.log('✅ No pending order reminders at this tick.');
    return;
  }

  console.log(`📨 Found ${due.length} order reminder(s) to dispatch.`);

  for (const order of due) {
    try {
      // Create a compatible object for dispatchReminder
      const orderData = {
        ...order,
        user_name: order.user?.name,
        user_phone: order.user?.mobile,
      };
      
      const result = await dispatchReminder(orderData);
      console.log(`🟢 Order ${order.id} ${result}.`);
    } catch (e) {
      console.error(`🔴 Unexpected error for order ${order.id}:`, e);
    }
    // 2‑second pause between messages
    await delay(2000);
  }
}

// Run every minute
// cron.schedule('*/1 * * * *', () => {
//   processDueReminders().catch((err) => console.error('❗ Cron job error:', err));
// });

// console.log('🚀 Reminder worker started – will run every minute.');
