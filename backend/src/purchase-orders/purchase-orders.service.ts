import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto'
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto'
import { PurchaseOrder } from './entities/purchase-order.entity'

@Injectable()
export class PurchaseOrdersService {
  constructor(private prisma: PrismaService) {}

  private generatePoNumber(): string {
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    return `PO${year}-${random}`
  }

  async create(createPurchaseOrderDto: CreatePurchaseOrderDto): Promise<PurchaseOrder> {
    const { items, ...poData } = createPurchaseOrderDto
    
    // Calculate total amount
    const total_amount = items.reduce((sum, item) => {
      const subtotal = item.quantity * item.unit_price
      return sum + subtotal
    }, 0)
    
    try {
      const purchaseOrder = await this.prisma.purchaseOrders.create({
        data: {
          ...poData,
          po_number: this.generatePoNumber(),
          order_date: new Date(),
          total_amount,
          status: 'pending',
          items: {
            create: items.map(item => ({
              ...item,
              subtotal: item.quantity * item.unit_price,
            })),
          },
        },
        include: {
          supplier: true,
          user: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      })
      
      return purchaseOrder
    } catch (error) {
      if (error.code === 'P2002') {
        // Retry with new PO number if duplicate
        return this.create(createPurchaseOrderDto)
      }
      if (error.code === 'P2003') {
        throw new NotFoundException('Invalid supplier_id, user_id, or product_id')
      }
      throw error
    }
  }

  async findAll(): Promise<PurchaseOrder[]> {
    return this.prisma.purchaseOrders.findMany({
      include: {
        supplier: true,
        user: true,
        items: {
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

  async findOne(id: number): Promise<PurchaseOrder> {
    const purchaseOrder = await this.prisma.purchaseOrders.findUnique({
      where: { id },
      include: {
        supplier: true,
        user: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    })
    
    if (!purchaseOrder) {
      throw new NotFoundException(`Purchase Order #${id} not found`)
    }
    
    return purchaseOrder
  }

  async update(id: number, updatePurchaseOrderDto: UpdatePurchaseOrderDto): Promise<PurchaseOrder> {
    try {
      const purchaseOrder = await this.prisma.purchaseOrders.update({
        where: { id },
        data: updatePurchaseOrderDto,
        include: {
          supplier: true,
          user: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      })
      
      // If status changed to 'received', update inventory
      if (updatePurchaseOrderDto.status === 'received') {
        // Update inventory for each item
        for (const item of purchaseOrder.items) {
          const inventory = await this.prisma.inventory.findFirst({
            where: {
              product_id: item.product_id,
              location: 'main',
            },
          })
          
          if (inventory) {
            await this.prisma.inventory.update({
              where: { id: inventory.id },
              data: {
                quantity: inventory.quantity + item.quantity,
              },
            })
          } else {
            await this.prisma.inventory.create({
              data: {
                product_id: item.product_id,
                quantity: item.quantity,
                location: 'main',
              },
            })
          }
        }
      }
      
      return purchaseOrder
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Purchase Order #${id} not found`)
      }
      throw error
    }
  }

  async remove(id: number): Promise<PurchaseOrder> {
    try {
      const purchaseOrder = await this.findOne(id)
      
      if (purchaseOrder.status !== 'pending') {
        throw new ConflictException('Can only delete pending purchase orders')
      }
      
      return await this.prisma.purchaseOrders.delete({
        where: { id },
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Purchase Order #${id} not found`)
      }
      throw error
    }
  }
}