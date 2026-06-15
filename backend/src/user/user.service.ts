import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import { User } from './entities/user.entity'
import * as bcrypt from 'bcrypt'

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10)
    
    try {
      const user = await this.prisma.users.create({
        data: {
          ...createUserDto,
          password: hashedPassword,
        },
        include: {
          role: true,
        },
      })
      
      const { password, ...result } = user
      return result as User
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Username already exists')
      }
      if (error.code === 'P2003') {
        throw new NotFoundException('Invalid role_id')
      }
      throw error
    }
  }

  async findAll(page = 1, limit = 10, search?: string, roleId?: number): Promise<any> {
    const skip = (page - 1) * limit
    const where: any = {}

    if (search) {
      where.username = { contains: search, mode: 'insensitive' }
    }

    if (roleId) {
      where.role_id = roleId
    }

    const [data, total] = await Promise.all([
      this.prisma.users.findMany({
        where,
        include: { role: true },
        skip,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.users.count({ where }),
    ])
    
    return {
      data: data.map(({ password, ...user }) => user as User),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    }
  }

  async findOne(id: number): Promise<User> {
    const user = await this.prisma.users.findUnique({
      where: { id },
      include: {
        role: true,
      },
    })
    
    if (!user) {
      throw new NotFoundException(`User #${id} not found`)
    }
    
    const { password, ...result } = user
    return result as User
  }

  async findByUsername(username: string): Promise<User & { password: string }> {
    const user = await this.prisma.users.findUnique({
      where: { username },
      include: {
        role: true,
      },
    })
    
    if (!user) {
      throw new NotFoundException(`User ${username} not found`)
    }
    
    return user
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    try {
      const user = await this.prisma.users.update({
        where: { id },
        data: updateUserDto,
        include: {
          role: true,
        },
      })
      
      const { password, ...result } = user
      return result as User
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`User #${id} not found`)
      }
      if (error.code === 'P2002') {
        throw new ConflictException('Username already exists')
      }
      if (error.code === 'P2003') {
        throw new NotFoundException('Invalid role_id')
      }
      throw error
    }
  }

  async remove(id: number): Promise<User> {
    try {
      const user = await this.prisma.users.delete({
        where: { id },
      })
      
      const { password, ...result } = user
      return result as User
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`User #${id} not found`)
      }
      if (error.code === 'P2003') {
        throw new ConflictException('Cannot delete user with related records')
      }
      throw error
    }
  }
}