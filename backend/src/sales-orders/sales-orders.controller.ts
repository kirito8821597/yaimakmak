import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { SalesOrdersService } from './sales-orders.service'
import { CreateSalesOrderDto } from './dto/create-sales-order.dto'
import { UpdateSalesOrderDto } from './dto/update-sales-order.dto'

@ApiTags('Sales Orders')
@Controller('sales-orders')
@SkipThrottle()
export class SalesOrdersController {
  constructor(private readonly salesOrdersService: SalesOrdersService) {}

  @Post()
  create(@Body() createSalesOrderDto: CreateSalesOrderDto) {
    return this.salesOrdersService.create(createSalesOrderDto)
  }

  @Get()
  findAll() {
    return this.salesOrdersService.findAll()
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.salesOrdersService.findOne(id)
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSalesOrderDto: UpdateSalesOrderDto) {
    return this.salesOrdersService.update(id, updateSalesOrderDto)
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.salesOrdersService.remove(id)
  }
}