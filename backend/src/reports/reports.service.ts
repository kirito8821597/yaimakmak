import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getSalesReport(startDate?: Date, endDate?: Date) {
    const where: any = {}

    if (startDate || endDate) {
      where.order_date = {}
      if (startDate) where.order_date.gte = startDate
      if (endDate) where.order_date.lte = endDate
    }

    const salesOrders = await this.prisma.sales_Orders.findMany({
      where,
      include: {
        orderDetails: true,
        customer: true,
      },
    })

    const totalSales = salesOrders.reduce(
      (sum, order) => sum + order.total_amount,
      0,
    )

    const totalOrders = salesOrders.length

    const bestSellingProducts = await this.prisma.order_Details.groupBy({
      by: ['product_id'],
      _sum: {
        qty: true,
        subtotal: true,
      },
      orderBy: {
        _sum: {
          qty: 'desc',
        },
      },
      take: 10,
    })

    const products = await Promise.all(
      bestSellingProducts.map(async (item) => {
        const product = await this.prisma.products.findUnique({
          where: { id: item.product_id },
        })

        return {
          ...product,
          total_qty: item._sum.qty,
          total_revenue: item._sum.subtotal,
        }
      }),
    )

    return {
      totalSales,
      totalOrders,
      bestSellingProducts: products,
      salesOrders,
    }
  }

  async getInventoryReport() {
    const inventory = await this.prisma.inventory.findMany({
      include: {
        product: true,
      },
    })

    const totalQuantity = inventory.reduce(
      (sum, item) => sum + item.quantity,
      0,
    )

    const lowStockItems = inventory.filter((item) => item.quantity < 10)

    const outOfStockItems = inventory.filter((item) => item.quantity === 0)

    return {
      totalQuantity,
      totalItems: inventory.length,
      lowStockItems,
      outOfStockItems,
      inventory,
    }
  }

  async getPurchaseOrderReport(startDate?: Date, endDate?: Date) {
    const where: any = {}

    if (startDate || endDate) {
      where.order_date = {}
      if (startDate) where.order_date.gte = startDate
      if (endDate) where.order_date.lte = endDate
    }

    const purchaseOrders = await this.prisma.purchaseOrders.findMany({
      where,
      include: {
        supplier: true,
        items: true,
      },
    })

    const totalPurchases = purchaseOrders.reduce(
      (sum, order) => sum + order.total_amount,
      0,
    )

    return {
      totalPurchases,
      totalOrders: purchaseOrders.length,
      purchaseOrders,
    }
  }
}