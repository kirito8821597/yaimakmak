import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  // Create roles
  const adminRole = await prisma.roles.create({
    data: {
      role_name: 'Admin',
    },
  })

  const userRole = await prisma.roles.create({
    data: {
      role_name: 'User',
    },
  })

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)
  const adminUser = await prisma.users.create({
    data: {
      username: 'admin',
      password: hashedPassword,
      role_id: adminRole.id,
    },
  })

  // Create normal user
  const userPassword = await bcrypt.hash('user123', 10)
  const normalUser = await prisma.users.create({
    data: {
      username: 'user1',
      password: userPassword,
      role_id: userRole.id,
    },
  })

  // Create suppliers
  const supplier1 = await prisma.suppliers.create({
    data: {
      supplier_name: 'บริษัท ABC จำกัด',
      contact_number: '02-123-4567',
      email: 'supplier1@abc.com',
      address: '123 ถนนสุขุมวิท กรุงเทพฯ 10110',
    },
  })

  const supplier2 = await prisma.suppliers.create({
    data: {
      supplier_name: 'บริษัท XYZ จำกัด',
      contact_number: '02-987-6543',
      email: 'supplier2@xyz.com',
      address: '456 ถนนพระราม 4 กรุงเทพฯ 10500',
    },
  })

  // Create customers
  const customer1 = await prisma.customers.create({
    data: {
      customer_name: 'ร้านค้าปลีก สมชาย',
      phone: '081-234-5678',
      email: 'somchai@shop.com',
      address: '789 ซอยลาดพร้าว กรุงเทพฯ',
    },
  })

  const customer2 = await prisma.customers.create({
    data: {
      customer_name: 'ร้านขายส่ง สมหญิง',
      phone: '082-345-6789',
      email: 'somying@wholesale.com',
      address: '321 ถนนเพชรบุรี กรุงเทพฯ',
    },
  })

  // Create products
  const product1 = await prisma.products.create({
    data: {
      product_name: 'น้ำดื่ม 600ml',
      unit_name: 'ขวด',
      price_buy: 5.00,
      price_sell: 10.00,
      supplier_id: supplier1.id,
      sku: 'WATER-600ML',
      image_url: null,
    },
  })

  const product2 = await prisma.products.create({
    data: {
      product_name: 'น้ำอัดลม 325ml',
      unit_name: 'กระป๋อง',
      price_buy: 12.00,
      price_sell: 20.00,
      supplier_id: supplier1.id,
      sku: 'SODA-325ML',
      image_url: null,
    },
  })

  const product3 = await prisma.products.create({
    data: {
      product_name: 'ขนมปัง',
      unit_name: 'ถุง',
      price_buy: 25.00,
      price_sell: 35.00,
      supplier_id: supplier2.id,
      sku: 'BREAD-500G',
      image_url: null,
    },
  })

  // Create initial inventory
  await prisma.inventory.createMany({
    data: [
      {
        product_id: product1.id,
        quantity: 100,
        location: 'main',
      },
      {
        product_id: product2.id,
        quantity: 50,
        location: 'main',
      },
      {
        product_id: product3.id,
        quantity: 30,
        location: 'main',
      },
    ],
  })

  console.log('Seed data created successfully!')
  console.log('Admin login: username=admin, password=admin123')
  console.log('User login: username=user1, password=user123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })