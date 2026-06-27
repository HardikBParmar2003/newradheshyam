import 'dotenv/config';
import prisma from '../config/db';
import bcrypt from 'bcryptjs';
import { productSeedData } from './products_data';

async function main() {
  console.log('Seeding Database...');

  // 1. Hash passwords
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Dev@123', salt);
  const userPassword = await bcrypt.hash('Dev@123', salt);

  // 2. Create Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@gmail.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@gmail.com',
      mobile: '9999999999',
      password_hash: adminPassword,
      role: 'admin',
      cust_type: 'online',
    },
  });
  console.log(`✅ Admin verified: ${admin.email}`);

  // 3. Create Normal User
  const user = await prisma.user.upsert({
    where: { email: 'user@gmail.com' },
    update: {},
    create: {
      name: 'Sample User',
      email: 'user@gmail.com',
      mobile: '8888888888',
      password_hash: userPassword,
      role: 'customer',
      cust_type: 'online',
    },
  });
  console.log(`✅ User verified: ${user.email}`);

  // 4. Create Sample Products
  console.log(`Inserting ${productSeedData.length} dynamic products...`);
  for (const productData of productSeedData) {
    const product = await prisma.product.upsert({
      where: { sku: productData.sku },
      update: productData, // Update it so we get the new image_gallery JSON structure on existing seeded items
      create: productData,
    });
    console.log(`✅ Product created/updated: ${product.name}`);
  }

  console.log('🎉 Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
