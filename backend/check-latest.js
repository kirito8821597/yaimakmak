const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const orders = await prisma.sales_Orders.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      order_number: true,
      user_id: true,
      status: true,
      createdAt: true
    }
  });
  console.log('All Orders:', orders);
  await prisma.$disconnect();
}

main();