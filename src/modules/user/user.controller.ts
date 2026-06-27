import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';

export class UserController {
  static async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;

      const data = await UserService.getAllUsers(page, limit, search);
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      next(error);
    }
  }

  static async getUser(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await UserService.getUserDetails((req.params.id as string));
      res.status(200).json({ success: true, data });
    } catch (error: any) {
      res.status(404).json({ success: false, message: error.message });
    }
  }

  static async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await UserService.updateUser((req.params.id as string), req.body);
      res.status(200).json({ success: true, data, message: 'User updated successfully' });
    } catch (error: any) {
      next(error);
    }
  }
}
