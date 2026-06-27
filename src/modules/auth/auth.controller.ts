import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.register(req.body);
      res.status(201).json({ success: true, data: user, message: 'User registered successfully' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { emailOrMobile, password } = req.body;
      const data = await AuthService.login(emailOrMobile, password);
      res.status(200).json({ success: true, data, message: 'Login successful' });
    } catch (error: any) {
      res.status(401).json({ success: false, message: error.message });
    }
  }

  static async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.getProfile(req.user.id);
      res.status(200).json({ success: true, data: user });
    } catch (error: any) {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  }

  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.updateProfile(req.user.id, req.body);
      res.status(200).json({ success: true, data: user, message: 'Profile updated successfully' });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
}
