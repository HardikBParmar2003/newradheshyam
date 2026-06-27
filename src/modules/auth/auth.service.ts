import prisma from '../../config/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class AuthService {
  static async register(userData: any) {
    const { name, email, mobile, password } = userData;
    
    // Check if user exists
    const userExists = await prisma.user.findFirst({
      where: {
        OR: [
          { mobile },
          { email }
        ]
      }
    });

    if (userExists) {
      throw new Error('User already exists with this mobile or email');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        mobile,
        password_hash: hashedPassword,
        role: 'customer',
        cust_type: 'online'
      },
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        role: true,
        avatar_url: true
      }
    });

    return newUser;
  }

  static async login(emailOrMobile: string, password: string) {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: emailOrMobile },
          { mobile: emailOrMobile }
        ]
      }
    });

    if (!user || !user.password_hash) {
      throw new Error('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign({ id: user.id.toString(), role: user.role }, process.env.JWT_SECRET || 'secret', {
      expiresIn: '30d',
    });

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, role: user.role, avatar_url: user.avatar_url }
    };
  }

  static async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        role: true,
        cust_type: true,
        avatar_url: true,
        created_at: true
      }
    });
    return user;
  }

  static async updateProfile(userId: string, data: any) {
    const { name, email, mobile, password, avatar_url } = data;
    const updateData: any = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (mobile) updateData.mobile = mobile;
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password_hash = await bcrypt.hash(password, salt);
    }
    const updatedUser = await prisma.user.update({
      where: { id: BigInt(userId) },
      data: updateData,
      select: { id: true, name: true, email: true, mobile: true, role: true, avatar_url: true }
    });
    return updatedUser;
  }
}
