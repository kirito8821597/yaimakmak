import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateSupplierDto } from './dto/create-supplier.dto'
import { UpdateSupplierDto } from './dto/update-supplier.dto'
import { Supplier } from './entities/supplier.entity'

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  async create(createSupplierDto: CreateSupplierDto): Promise<Supplier> {
    try {
      return await this.prisma.suppliers.create({
        data: createSupplierDto,
      })
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists')
      }
      throw error
    }
  }

  async findAll(page = 1, limit = 10, search?: string): Promise<any> {
    const skip = (page - 1) * limit
    const where: any = {}

    if (search) {
      where.supplier_name = { contains: search, mode: 'insensitive' }
    }

    const [data, total] = await Promise.all([
      this.prisma.suppliers.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
      }),
      this.prisma.suppliers.count({ where }),
    ])

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }
  }

  async findOne(id: number): Promise<Supplier> {
    const supplier = await this.prisma.suppliers.findUnique({
      where: { id },
    })
    
    if (!supplier) {
      throw new NotFoundException(`Supplier #${id} not found`)
    }
    
    return supplier
  }

  async update(id: number, updateSupplierDto: UpdateSupplierDto): Promise<Supplier> {
    try {
      return await this.prisma.suppliers.update({
        where: { id },
        data: updateSupplierDto,
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Supplier #${id} not found`)
      }
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists')
      }
      throw error
    }
  }

  async remove(id: number): Promise<Supplier> {
    try {
      return await this.prisma.suppliers.delete({
        where: { id },
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Supplier #${id} not found`)
      }
      if (error.code === 'P2003') {
        throw new ConflictException('Cannot delete supplier with associated products or purchase orders')
      }
      throw error
    }
  }

  async followSupplier(supplierId: number, userId: number) {
    try {
      return await this.prisma.supplierFollows.create({
        data: {
          user_id: userId,
          supplier_id: supplierId,
        },
      })
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Already following this supplier')
      }
      if (error.code === 'P2025') {
        throw new NotFoundException('Supplier or User not found')
      }
      throw error
    }
  }

  async unfollowSupplier(supplierId: number, userId: number) {
    try {
      return await this.prisma.supplierFollows.deleteMany({
        where: {
          user_id: userId,
          supplier_id: supplierId,
        },
      })
    } catch (error) {
      throw error
    }
  }

  async isFollowing(supplierId: number, userId: number): Promise<boolean> {
    const follow = await this.prisma.supplierFollows.findFirst({
      where: {
        user_id: userId,
        supplier_id: supplierId,
      },
    })
    return !!follow
  }
}
