import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateCustomerDto } from './dto/create-customer.dto'
import { UpdateCustomerDto } from './dto/update-customer.dto'
import { Customer } from './entities/customer.entity'

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  async create(createCustomerDto: CreateCustomerDto): Promise<Customer> {
    try {
      return await this.prisma.customers.create({
        data: createCustomerDto,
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
      where.OR = [
        { customer_name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [data, total] = await Promise.all([
      this.prisma.customers.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
      }),
      this.prisma.customers.count({ where }),
    ])

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }
  }

  async findOne(id: number): Promise<Customer> {
    const customer = await this.prisma.customers.findUnique({
      where: { id },
    })
    
    if (!customer) {
      throw new NotFoundException(`Customer #${id} not found`)
    }
    
    return customer
  }

  async update(id: number, updateCustomerDto: UpdateCustomerDto): Promise<Customer> {
    try {
      return await this.prisma.customers.update({
        where: { id },
        data: updateCustomerDto,
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Customer #${id} not found`)
      }
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists')
      }
      throw error
    }
  }

  async remove(id: number): Promise<Customer> {
    try {
      return await this.prisma.customers.delete({
        where: { id },
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Customer #${id} not found`)
      }
      if (error.code === 'P2003') {
        throw new ConflictException('Cannot delete customer with associated sales orders')
      }
      throw error
    }
  }
}