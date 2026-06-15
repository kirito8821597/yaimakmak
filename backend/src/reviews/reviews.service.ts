import { Injectable, ConflictException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateReviewDto } from './dto/create-review.dto'

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async createReview(dto: CreateReviewDto, userId: number) {
    try {
      const review = await this.prisma.reviews.create({
        data: {
          user_id: userId,
          product_id: dto.product_id,
          rating: dto.rating,
          comment: dto.comment,
        },
        include: {
          user: {
            select: {
              username: true,
            },
          },
        },
      })
      return review
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('You have already reviewed this product')
      }
      throw error
    }
  }

  async getReviewsByProduct(productId: number) {
    const reviews = await this.prisma.reviews.findMany({
      where: { product_id: productId },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0

    return {
      reviews,
      averageRating: Number(avgRating.toFixed(1)),
      totalReviews: reviews.length,
    }
  }
}
