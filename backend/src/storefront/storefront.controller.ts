import { Body, Controller, Get, Param, Post, Query, Request, UseGuards } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { StorefrontService } from './storefront.service'
import { StorefrontOrderDto } from './dto/create-order.dto'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'

@ApiTags('Storefront')
@Controller('storefront')
@SkipThrottle()
export class StorefrontController {
  constructor(private readonly storefrontService: StorefrontService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Get storefront categories' })
  @ApiResponse({ status: 200, description: 'Categories retrieved' })
  async getCategories() {
    return this.storefrontService.getCategories()
  }

  @Get('brands')
  @ApiOperation({ summary: 'Get storefront brands' })
  @ApiResponse({ status: 200, description: 'Brands retrieved' })
  async getBrands() {
    return this.storefrontService.getBrands()
  }

  @Get('products')
  @ApiOperation({ summary: 'Get storefront products' })
  @ApiResponse({ status: 200, description: 'Products retrieved' })
  async getProducts(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('sort') sort?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    return this.storefrontService.getProducts({
      search,
      category,
      sort,
      limit: limit ? Number(limit) : undefined,
      page: page ? Number(page) : undefined,
    })
  }

  @Get('products/:id')
  @ApiOperation({ summary: 'Get storefront product detail' })
  @ApiResponse({ status: 200, description: 'Product retrieved' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async getProduct(@Param('id') id: string) {
    return this.storefrontService.getProduct(Number(id))
  }

  @UseGuards(JwtAuthGuard)
  @UseGuards(JwtAuthGuard)
  @Post('orders')
  @ApiOperation({ summary: 'Create storefront order' })
  @ApiResponse({ status: 201, description: 'Order created' })
  async createOrder(@Request() req, @Body() orderDto: StorefrontOrderDto) {
    return this.storefrontService.createOrder(orderDto, req.user.id)
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-orders')
  @ApiOperation({ summary: 'Get logged-in user orders history' })
  @ApiResponse({ status: 200, description: 'Orders retrieved' })
  async getMyOrders(@Request() req) {
    return this.storefrontService.getMyOrders(Number(req.user.id));
  }

  @Get('orders/:orderNumber')
  @ApiOperation({ summary: 'Get storefront order tracking' })
  @ApiResponse({ status: 200, description: 'Order tracking retrieved' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async getOrderTracking(@Param('orderNumber') orderNumber: string) {
    return this.storefrontService.getOrderTracking(orderNumber)
  }
}
