import { Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { AdminService } from './admin.service'
import { UpdateOrderStatusDto, UpdateUserRoleDto } from './dto/admin.dto'

@ApiTags('Admin')
@Controller('admin')
@SkipThrottle()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('orders')
  @ApiOperation({ summary: 'Get all customer orders' })
  @ApiResponse({ status: 200, description: 'Orders retrieved' })
  async getOrders() {
    return this.adminService.getOrders()
  }

  @Patch('orders/:id/status')
  @ApiOperation({ summary: 'Update customer order status' })
  @ApiResponse({ status: 200, description: 'Order status updated' })
  async updateOrderStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    return this.adminService.updateOrderStatus(id, updateOrderStatusDto.status)
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Users retrieved' })
  async getUsers() {
    return this.adminService.getUsers()
  }

  @Patch('users/role')
  @ApiOperation({ summary: 'Update user role' })
  @ApiResponse({ status: 200, description: 'User role updated' })
  async updateUserRole(@Body() updateUserRoleDto: UpdateUserRoleDto) {
    return this.adminService.updateUserRole(updateUserRoleDto.user_id, updateUserRoleDto.role_name)
  }
}
