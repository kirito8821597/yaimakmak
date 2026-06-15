import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateSalesOrderDto } from './dto/create-sales-order.dto'
import { UpdateSalesOrderDto } from './dto/update-sales-order.dto'
import { SalesOrder } from './entities/sales-order.entity'

@Injectable()
export class SalesOrdersService {
  constructor(private prisma: PrismaService) {}

  private generateOrderNumber(): string {
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    return `INV${year}-${random}`
  }

  async create(createSalesOrderDto: CreateSalesOrderDto): Promise<SalesOrder> {
    const { orderDetails, ...orderData } = createSalesOrderDto
    
    // Validate inventory and prepare order details
    const preparedDetails = []
    let total_amount = 0
    
    for (const detail of orderDetails) {
      // Get product info
      const product = await this.prisma.products.findUnique({
        where: { id: detail.product_id },
      })
      
      if (!product) {
        throw new NotFoundException(`Product #${detail.product_id} not found`)
      }
      
      // Check inventory
      const inventory = await this.prisma.inventory.findFirst({
        where: {
          product_id: detail.product_id,
          location: 'main',
        },
      })
      
      if (!inventory || inventory.quantity < detail.qty) {
        throw new ConflictException(
          `Insufficient inventory for product "${product.product_name}". ` +
          `Available: ${inventory?.quantity || 0}, Requested: ${detail.qty}`
        )
      }
      
      const subtotal = detail.qty * product.price_sell
      total_amount += subtotal
      
      preparedDetails.push({
        ...detail,
        unit_snapshot: product.unit_name,
        price_snapshot: product.price_sell,
        subtotal,
      })
    }
    
    try {
      // Create sales order with details in a transaction
      const salesOrder = await this.prisma.$transaction(async (tx) => {
        // Create the order
        const order = await tx.sales_Orders.create({
          data: {
            ...orderData,
            order_number: this.generateOrderNumber(),
            order_date: new Date(),
            total_amount,
            status: 'pending',
            orderDetails: {
              create: preparedDetails,
            },
          },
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
        
        // Update inventory
        for (const detail of orderDetails) {
          await tx.inventory.updateMany({
            where: {
              product_id: detail.product_id,
              location: 'main',
            },
            data: {
              quantity: {
                decrement: detail.qty,
              },
            },
          })
        }
        
        return order
      })
      
      return salesOrder
    } catch (error) {
      if (error.code === 'P2002') {
        // Retry with new order number if duplicate
        return this.create(createSalesOrderDto)
      }
      if (error.code === 'P2003') {
        throw new NotFoundException('Invalid customer_id or user_id')
      }
      throw error
    }
  }

  async findAll(): Promise<SalesOrder[]> {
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

  async findOne(id: number): Promise<SalesOrder> {
    const salesOrder = await this.prisma.sales_Orders.findUnique({
      where: { id },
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
    
    if (!salesOrder) {
      throw new NotFoundException(`Sales Order #${id} not found`)
    }
    
    return salesOrder
  }

  async update(id: number, updateSalesOrderDto: UpdateSalesOrderDto): Promise<SalesOrder> {
    try {
      const salesOrder = await this.prisma.sales_Orders.update({
        where: { id },
        data: updateSalesOrderDto,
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
      
      // If order is cancelled, restore inventory
      if (updateSalesOrderDto.status === 'cancelled') {
        for (const detail of salesOrder.orderDetails) {
          await this.prisma.inventory.updateMany({
            where: {
              product_id: detail.product_id,
              location: 'main',
            },
            data: {
              quantity: {
                increment: detail.qty,
              },
            },
          })
        }
      }
      
      return salesOrder
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Sales Order #${id} not found`)
      }
      throw error
    }
  }

  async remove(id: number): Promise<SalesOrder> {
    try {
      const salesOrder = await this.findOne(id)
      
      if (salesOrder.status !== 'pending') {
        throw new ConflictException('Can only delete pending sales orders')
      }
      
      // Restore inventory before deleting
      for (const detail of salesOrder.orderDetails) {
        await this.prisma.inventory.updateMany({
          where: {
            product_id: detail.product_id,
            location: 'main',
          },
          data: {
            quantity: {
              increment: detail.qty,
            },
          },
        })
      }
      
      return await this.prisma.sales_Orders.delete({
        where: { id },
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Sales Order #${id} not found`)
      }
      throw error
    }
  }
}
