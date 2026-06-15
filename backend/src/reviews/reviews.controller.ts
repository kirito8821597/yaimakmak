import { Controller, Post, Get, Body, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { ReviewsService } from './reviews.service'
import { CreateReviewDto } from './dto/create-review.dto'

@ApiTags('Reviews')
@Controller('reviews')
@SkipThrottle()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a product review' })
  @ApiResponse({ status: 201, description: 'Review created' })
  async createReview(@Body() dto: CreateReviewDto, @Request() req: any) {
    const userId = req.user?.id || req.user?.userId || req.user?.sub
    return this.reviewsService.createReview(dto, userId)
  }

  @Get('product/:productId')
  @ApiOperation({ summary: 'Get reviews for a product' })
  @ApiResponse({ status: 200, description: 'Reviews retrieved' })
  async getReviews(@Param('productId', ParseIntPipe) productId: number) {
    return this.reviewsService.getReviewsByProduct(productId)
  }
}
