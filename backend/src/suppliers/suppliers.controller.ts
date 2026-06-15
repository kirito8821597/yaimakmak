import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { SuppliersService } from './suppliers.service'
import { CreateSupplierDto } from './dto/create-supplier.dto'
import { UpdateSupplierDto } from './dto/update-supplier.dto'

@ApiTags('Suppliers')
@Controller('suppliers')
@SkipThrottle()
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new supplier' })
  @ApiResponse({ status: 201, description: 'Supplier created' })
  create(@Body() createSupplierDto: CreateSupplierDto) {
    return this.suppliersService.create(createSupplierDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get all suppliers with pagination' })
  @ApiResponse({ status: 200, description: 'Suppliers retrieved' })
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.suppliersService.findAll(
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      search,
    )
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a supplier by ID' })
  @ApiResponse({ status: 200, description: 'Supplier retrieved' })
  findOne(@Param('id') id: string) {
    return this.suppliersService.findOne(Number(id))
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a supplier' })
  @ApiResponse({ status: 200, description: 'Supplier updated' })
  update(@Param('id') id: string, @Body() updateSupplierDto: UpdateSupplierDto) {
    return this.suppliersService.update(Number(id), updateSupplierDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a supplier' })
  @ApiResponse({ status: 200, description: 'Supplier deleted' })
  remove(@Param('id') id: string) {
    return this.suppliersService.remove(Number(id))
  }

  @Post(':id/follow')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Follow a supplier' })
  @ApiResponse({ status: 201, description: 'Supplier followed' })
  async follow(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;
    return this.suppliersService.followSupplier(id, userId)
  }

  @Delete(':id/follow')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Unfollow a supplier' })
  @ApiResponse({ status: 200, description: 'Supplier unfollowed' })
  async unfollow(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;
    return this.suppliersService.unfollowSupplier(id, userId)
  }

  @Get(':id/follow-status')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Check if user is following a supplier' })
  @ApiResponse({ status: 200, description: 'Follow status retrieved' })
  async getFollowStatus(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;
    const isFollowing = await this.suppliersService.isFollowing(id, userId)
    return { isFollowing }
  }
}
