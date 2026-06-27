import prisma from '../../config/db';

export class UserService {
  static async getAllUsers(page: number = 1, limit: number = 10, search?: string) {
    const offset = (page - 1) * limit;
    
    const whereClause: any = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { mobile: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ]
    } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        skip: offset,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true, name: true, email: true, mobile: true, role: true, cust_type: true, created_at: true
        }
      }),
      prisma.user.count({ where: whereClause })
    ]);

    return { users, total, page, limit };
  }

  static async getUserDetails(id: string) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(id) },
      select: {
        id: true, name: true, email: true, mobile: true, role: true, cust_type: true, created_at: true,
        orders: { orderBy: { created_at: 'desc' } },
        eye_prescriptions: { orderBy: { prescription_date: 'desc' } }
      }
    });

    if (!user) throw new Error('User not found');
    
    return user;
  }

  static async updateUser(id: string, data: any) {
    try {
      const user = await prisma.user.update({
        where: { id: BigInt(id) },
        data: {
          ...data,
          updated_at: new Date()
        },
        select: { id: true, name: true, email: true, mobile: true, role: true, cust_type: true }
      });
      return user;
    } catch (e) {
      throw new Error('User not found');
    }
  }
}
