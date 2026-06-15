import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateRoleDto } from './dto/create-role.dto'
import { UpdateRoleDto } from './dto/update-role.dto'
import { Role } from './entities/role.entity'

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    try {
      return await this.prisma.roles.create({
        data: createRoleDto,
      })
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Role name already exists')
      }
      throw error
    }
  }

  async findAll(page = 1, limit = 10, search?: string): Promise<any> {
    const skip = (page - 1) * limit
    const where: any = {}

    if (search) {
      where.role_name = { contains: search, mode: 'insensitive' }
    }

    const [data, total] = await Promise.all([
      this.prisma.roles.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.roles.count({ where }),
    ])

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.prisma.roles.findUnique({
      where: { id },
    })
    
    if (!role) {
      throw new NotFoundException(`Role #${id} not found`)
    }
    
    return role
  }

  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    try {
      const role = await this.prisma.roles.update({
        where: { id },
        data: updateRoleDto,
      })
      return role
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Role #${id} not found`)
      }
      if (error.code === 'P2002') {
        throw new ConflictException('Role name already exists')
      }
      throw error
    }
  }

  async remove(id: number): Promise<Role> {
    try {
      return await this.prisma.roles.delete({
        where: { id },
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Role #${id} not found`)
      }
      if (error.code === 'P2003') {
        throw new ConflictException('Cannot delete role with associated users')
      }
      throw error
    }
  }
}