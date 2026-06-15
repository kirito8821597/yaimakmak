import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateInventoryDto } from './dto/create-inventory.dto'
import { UpdateInventoryDto } from './dto/update-inventory.dto'
import { Inventory } from './entities/inventory.entity'

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async create(createInventoryDto: CreateInventoryDto): Promise<Inventory> {
    const { location = 'main', ...rest } = createInventoryDto
    
    try {
      return await this.prisma.inventory.create({
        data: {
          ...rest,
          location,
        },
        include: {
          product: true,
        },
      })
    } catch (error) {
      if (error.code === 'P2003') {
        throw new NotFoundException('Invalid product_id')
      }
      throw error
    }
  }

  async findAll(page = 1, limit = 10, search?: string, location?: string): Promise<any> {
    const skip = (page - 1) * limit
    const where: any = {}

    if (location) {
      where.location = { equals: location, mode: 'insensitive' }
    }

    if (search) {
      where.product = {
        product_name: { contains: search, mode: 'insensitive' },
      }
    }

    const [data, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where,
        include: {
          product: true,
        },
        skip,
        take: limit,
        orderBy: { quantity: 'asc' },
      }),
      this.prisma.inventory.count({ where }),
    ])

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }
  }

  async findOne(id: number): Promise<Inventory> {
    const inventory = await this.prisma.inventory.findUnique({
      where: { id },
      include: {
        product: true,
      },
    })
    
    if (!inventory) {
      throw new NotFoundException(`Inventory #${id} not found`)
    }
    
    return inventory
  }

  async findByProduct(productId: number): Promise<Inventory[]> {
    return this.prisma.inventory.findMany({
      where: { product_id: productId },
      include: {
        product: true,
      },
    })
  }

  async update(id: number, updateInventoryDto: UpdateInventoryDto): Promise<Inventory> {
    try {
      return await this.prisma.inventory.update({
        where: { id },
        data: updateInventoryDto,
        include: {
          product: true,
        },
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Inventory #${id} not found`)
      }
      if (error.code === 'P2003') {
        throw new NotFoundException('Invalid product_id')
      }
      throw error
    }
  }

  async updateQuantity(id: number, quantity: number): Promise<Inventory> {
    return this.update(id, { quantity })
  }

  async adjustQuantity(id: number, adjustment: number): Promise<Inventory> {
    const inventory = await this.findOne(id)
    const newQuantity = inventory.quantity + adjustment
    
    if (newQuantity < 0) {
      throw new ConflictException('Insufficient inventory')
    }
    
    return this.updateQuantity(id, newQuantity)
  }

  async remove(id: number): Promise<Inventory> {
    try {
      return await this.prisma.inventory.delete({
        where: { id },
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Inventory #${id} not found`)
      }
      throw error
    }
  }
}