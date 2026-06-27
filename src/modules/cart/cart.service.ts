import prisma from '../../config/db';

export class CartService {
  static async getCart(userId: string) {
    const items = await prisma.cartItem.findMany({
      where: { user_id: BigInt(userId) },
      include: {
        product: {
          select: { name: true, price: true, image_url: true, brand: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    return items.map(item => ({
      id: item.id,
      quantity: item.quantity,
      product_id: item.product_id,
      product: {
        name: item.product?.name,
        price: item.product?.price,
        image_url: item.product?.image_url,
        brand: item.product?.brand
      }
    }));
  }

  static async addToCart(userId: string, productId: string, quantity: number) {
    const item = await prisma.cartItem.upsert({
      where: {
        user_id_product_id: {
          user_id: BigInt(userId),
          product_id: BigInt(productId)
        }
      },
      update: {
        quantity: { increment: quantity }
      },
      create: {
        user_id: BigInt(userId),
        product_id: BigInt(productId),
        quantity: quantity
      }
    });

    return item;
  }

  static async updateQuantity(userId: string, cartItemId: string, quantity: number) {
    try {
      const item = await prisma.cartItem.updateMany({
        where: { id: BigInt(cartItemId), user_id: BigInt(userId) },
        data: { quantity }
      });
      
      if (item.count === 0) throw new Error('Cart item not found');
      
      return await prisma.cartItem.findUnique({ where: { id: BigInt(cartItemId) } });
    } catch (error) {
      throw new Error('Cart item not found');
    }
  }

  static async removeItem(userId: string, cartItemId: string) {
    const result = await prisma.cartItem.deleteMany({
      where: { id: BigInt(cartItemId), user_id: BigInt(userId) }
    });
    if (result.count === 0) throw new Error('Cart item not found');
    return true;
  }

  static async clearCart(userId: string) {
    await prisma.cartItem.deleteMany({
      where: { user_id: BigInt(userId) }
    });
    return true;
  }
}
