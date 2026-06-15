import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { AdminOrderStatus, AdminUserRole } from './dto/admin.dto'

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getOrders() {
    return this.prisma.sales_Orders.findMany({
      include: {
        customer: true,
        user: true,
        orderDetails: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        order_date: 'desc',
      },
    })
  }

  async updateOrderStatus(id: number, status: AdminOrderStatus) {
    const allowed = Object.values(AdminOrderStatus)
    if (!allowed.includes(status)) {
      throw new BadRequestException('Invalid order status')
    }

    try {
      const order = await this.prisma.sales_Orders.update({
        where: { id },
        data: { status },
        include: {
          customer: true,
          user: true,
          orderDetails: {
            include: {
              product: true,
            },
          },
        },
      })
      return order
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Order not found')
      }
      throw error
    }
  }

  async getUsers() {
    return this.prisma.users.findMany({
      include: {
        role: true,
      },
      orderBy: {
        id: 'asc',
      },
    })
  }

  async updateUserRole(userId: number, roleName: AdminUserRole) {
    const role = await this.prisma.roles.findFirst({
      where: { role_name: roleName },
    })

    if (!role) {
      throw new NotFoundException('Role not found')
    }

    try {
      const user = await this.prisma.users.update({
        where: { id: userId },
        data: { role_id: role.id },
        include: {
          role: true,
        },
      })
      return user
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('User not found')
      }
      throw error
    }
  }
}
