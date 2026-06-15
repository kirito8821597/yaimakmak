import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateProductDto } from './dto/create-product.dto'
import { UpdateProductDto } from './dto/update-product.dto'
import { Product } from './entities/product.entity'

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const { product_images, ...productData } = createProductDto as any

    try {
      const product = await this.prisma.products.create({
        data: productData,
        include: {
          supplier: true,
          productImages: true,
        },
      })

      if (product_images?.length) {
        await this.prisma.productImages.createMany({
          data: product_images.map((url: string, index: number) => ({
            product_id: product.id,
            image_url: url,
            sort_order: index,
          })),
        })
      }

      const createdProduct = await this.prisma.products.findUnique({
        where: { id: product.id },
        include: {
          supplier: true,
          productImages: true,
        },
      })
      if (!createdProduct) {
        throw new NotFoundException('Product not found after creation')
      }
      return createdProduct
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('SKU already exists')
      }
      if (error.code === 'P2003') {
        throw new NotFoundException('Invalid supplier_id')
      }
      throw error
    }
  }

  async findAll(
    page = 1,
    limit = 10,
    search?: string,
    supplierId?: number,
  ): Promise<any> {
    const skip = (page - 1) * limit
    const where: any = {}

    if (search) {
      where.OR = [
        { product_name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (supplierId) {
      where.supplier_id = supplierId
    }

    const [data, total] = await Promise.all([
      this.prisma.products.findMany({
        where,
        include: {
          supplier: true,
          productImages: true,
        },
        skip,
        take: limit,
        orderBy: {
          id: 'asc',
        },
      }),
      this.prisma.products.count({ where }),
    ])

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.prisma.products.findUnique({
      where: { id },
      include: {
        supplier: true,
        productImages: true,
      },
    })
    
    if (!product) {
      throw new NotFoundException(`Product #${id} not found`)
    }
    
    return product
  }

  async update(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
    const { product_images, ...productData } = updateProductDto as any

    try {
      await this.prisma.products.update({
        where: { id },
        data: productData,
      })

      if (product_images) {
        await this.prisma.productImages.deleteMany({
          where: { product_id: id },
        })

        if (product_images.length) {
          await this.prisma.productImages.createMany({
            data: product_images.map((url: string, index: number) => ({
              product_id: id,
              image_url: url,
              sort_order: index,
            })),
          })
        }
      }

      const updatedProduct = await this.prisma.products.findUnique({
        where: { id },
        include: {
          supplier: true,
          productImages: true,
        },
      })
      if (!updatedProduct) {
        throw new NotFoundException(`Product #${id} not found after update`)
      }
      return updatedProduct
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Product #${id} not found`)
      }
      if (error.code === 'P2002') {
        throw new ConflictException('SKU already exists')
      }
      if (error.code === 'P2003') {
        throw new NotFoundException('Invalid supplier_id')
      }
      throw error
    }
  }

  async remove(id: number): Promise<Product> {
    try {
      return await this.prisma.products.delete({
        where: { id },
      })
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Product #${id} not found`)
      }
      if (error.code === 'P2003') {
        throw new ConflictException('Cannot delete product with related records')
      }
      throw error
    }
  }
}
