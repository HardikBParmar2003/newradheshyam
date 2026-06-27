import axios from 'axios';
import db from '../db/knex.js';
import { config } from 'dotenv';
config();

/**
 * Send a reminder via the locally‑hosted Evolution API.
 * Works on the existing `orders` table (reminder_sent, reminder_date).
 *
 * @param {Object} order - Row from the `orders` table.
 * @returns {'sent'|'failed'}
 */
export async function dispatchReminder(order) {
  const payload = {
    number: order.user_phone, // expects column `mobile` from users table
    options: { delay: 1200, presence: 'composing' },
    textMessage: {
      text: `🔔 *Your Specs Reminder* 🔔\n\nHey ${order.user_name} 👋,\nYou bought *${order.task_title}* on ${new Date(order.created_at).toLocaleDateString()}, and it’s already been ${order.reminder_months} month(s). Consider checking out our latest specs!`,
    },
  };

  const url = 'http://localhost:8080/message/sendText/reminder_bot';
  const apiKey = process.env.EVO_API_KEY || 'bot_password_xyz';

  try {
    const response = await axios.post(url, payload, {
      headers: { apikey: apiKey },
      timeout: 10000,
    });

    if (response.status >= 200 && response.status < 300) {
      await db('orders')
        .where({ id: order.id })
        .update({ reminder_sent: true, updated_at: db.fn.now() });
      return 'sent';
    }

    await db('orders')
      .where({ id: order.id })
      .update({ reminder_sent: false, updated_at: db.fn.now() });
    return 'failed';
  } catch (err) {
    console.error(`❌ Order ${order.id} reminder error:`, err?.response?.data || err?.message || err);
    await db('orders')
      .where({ id: order.id })
      .update({ reminder_sent: false, updated_at: db.fn.now() });
    return 'failed';
  }
}
