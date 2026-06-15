import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getSummary() {
    const [
      totalProducts,
      totalCustomers,
      totalSuppliers,
      totalUsers,
      totalSales,
      totalPurchaseOrders,
      totalInventory,
    ] = await Promise.all([
      this.prisma.products.count(),
      this.prisma.customers.count(),
      this.prisma.suppliers.count(),
      this.prisma.users.count(),
      this.prisma.sales_Orders.aggregate({
        _sum: { total_amount: true },
      }),
      this.prisma.purchaseOrders.aggregate({
        _sum: { total_amount: true },
      }),
      this.prisma.inventory.aggregate({
        _sum: { quantity: true },
      }),
    ])

    return {
      totalProducts,
      totalCustomers,
      totalSuppliers,
      totalUsers,
      totalSales: totalSales?._sum?.total_amount || 0,
      totalPurchaseOrders: totalPurchaseOrders?._sum?.total_amount || 0,
      totalInventory: totalInventory?._sum?.quantity || 0,
    }
  }

  async getSalesAnalytics() {
    const salesOrders = await this.prisma.sales_Orders.findMany({
      orderBy: { order_date: 'desc' },
      take: 30,
    })

    const salesByStatus = await this.prisma.sales_Orders.groupBy({
      by: ['status'],
      _count: true,
      _sum: { total_amount: true },
    })

    return {
      recentSales: salesOrders,
      salesByStatus,
    }
  }

  async getInventoryAnalytics() {
    const inventory = await this.prisma.inventory.findMany({
      include: { product: true },
      orderBy: { quantity: 'asc' },
      take: 20,
    })

    return {
      lowStockItems: inventory.filter((item) => item.quantity < 10),
      topInventoryItems: [...inventory].sort((a, b) => b.quantity - a.quantity).slice(0, 10),
    }
  }

  async getActivityFeed() {
    const recentOrders = await this.prisma.sales_Orders.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true,
        user: true,
      },
    })

    const recentPurchaseOrders = await this.prisma.purchaseOrders.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        supplier: true,
        user: true,
      },
    })

    return {
      recentSalesOrders: recentOrders,
      recentPurchaseOrders,
    }
  }
}