import { Request, Response, NextFunction } from 'express';
import { ReminderService } from './reminder.service';

export class ReminderController {
  static async getDueReminders(req: Request, res: Response, next: NextFunction) {
    try {
      const reminders = await ReminderService.getDueReminders();
      res.status(200).json({ success: true, data: { reminders } });
    } catch (error: any) {
      next(error);
    }
  }

  static async markSent(req: Request, res: Response, next: NextFunction) {
    try {
      await ReminderService.markReminderSent((req.params.id as string));
      res.status(200).json({ success: true, message: 'Reminder marked as sent' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
