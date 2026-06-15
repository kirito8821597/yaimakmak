import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { InventoryService } from './inventory.service'
import { CreateInventoryDto } from './dto/create-inventory.dto'
import { UpdateInventoryDto } from './dto/update-inventory.dto'

@ApiTags('Inventory')
@Controller('inventory')
@SkipThrottle()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new inventory record' })
  @ApiResponse({ status: 201, description: 'Inventory record created' })
  create(@Body() createInventoryDto: CreateInventoryDto) {
    return this.inventoryService.create(createInventoryDto)
  }

  @Get()
  @ApiOperation({ summary: 'Get all inventory with pagination' })
  @ApiResponse({ status: 200, description: 'Inventory records retrieved' })
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('location') location?: string,
  ) {
    return this.inventoryService.findAll(
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
      search,
      location,
    )
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an inventory record by ID' })
  @ApiResponse({ status: 200, description: 'Inventory record retrieved' })
  findOne(@Param('id') id: string) {
    return this.inventoryService.findOne(Number(id))
  }

  @Get('product/:productId')
  @ApiOperation({ summary: 'Get inventory by product ID' })
  @ApiResponse({ status: 200, description: 'Inventory records retrieved' })
  findByProduct(@Param('productId') productId: string) {
    return this.inventoryService.findByProduct(Number(productId))
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an inventory record' })
  @ApiResponse({ status: 200, description: 'Inventory record updated' })
  update(@Param('id') id: string, @Body() updateInventoryDto: UpdateInventoryDto) {
    return this.inventoryService.update(Number(id), updateInventoryDto)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an inventory record' })
  @ApiResponse({ status: 200, description: 'Inventory record deleted' })
  remove(@Param('id') id: string) {
    return this.inventoryService.remove(Number(id))
  }
}