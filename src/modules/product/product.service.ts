import prisma from '../../config/db';

export class ProductService {
  static async getAllProducts(filters: any) {
    const whereCondition: any = { is_active: true };

    if (filters.brand) whereCondition.brand = filters.brand;
    if (filters.frame_type) whereCondition.frame_type = filters.frame_type;
    if (filters.gender) whereCondition.gender = filters.gender;

    const products = await prisma.product.findMany({
      where: whereCondition,
      orderBy: { created_at: 'desc' }
    });

    return products;
  }

  static async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id: BigInt(id) }
    });
    
    if (!product || !product.is_active) {
      throw new Error('Product not found');
    }
    return product;
  }

  static async createProduct(data: any) {
    const {
      name, brand, sku, description, frame_type, material, shape, gender,
      price, stock_quantity, image_url, default_reminder_months
    } = data;

    const product = await prisma.product.create({
      data: {
        name, brand, sku, description, frame_type, material, shape, gender,
        price, stock_quantity: stock_quantity || 0, image_url, default_reminder_months: default_reminder_months || 12
      }
    });

    return product;
  }

  static async updateProduct(id: string, data: any) {
    const fields = Object.keys(data);
    if (fields.length === 0) return this.getProductById(id);

    try {
      const product = await prisma.product.update({
        where: { id: BigInt(id) },
        data: {
          ...data,
          updated_at: new Date()
        }
      });
      return product;
    } catch (e) {
      throw new Error('Product not found');
    }
  }

  static async deleteProduct(id: string) {
    try {
      await prisma.product.update({
        where: { id: BigInt(id) },
        data: { is_active: false }
      });
      return true;
    } catch (e) {
      throw new Error('Product not found');
    }
  }
}
