import { Controller, Get } from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { DashboardService } from './dashboard.service'

@ApiTags('Dashboard')
@Controller('dashboard')
@SkipThrottle()
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get dashboard summary' })
  @ApiResponse({ status: 200, description: 'Dashboard summary' })
  async getSummary() {
    return this.dashboardService.getSummary()
  }

  @Get('sales-analytics')
  @ApiOperation({ summary: 'Get sales analytics' })
  @ApiResponse({ status: 200, description: 'Sales analytics' })
  async getSalesAnalytics() {
    return this.dashboardService.getSalesAnalytics()
  }

  @Get('inventory-analytics')
  @ApiOperation({ summary: 'Get inventory analytics' })
  @ApiResponse({ status: 200, description: 'Inventory analytics' })
  async getInventoryAnalytics() {
    return this.dashboardService.getInventoryAnalytics()
  }

  @Get('activity-feed')
  @ApiOperation({ summary: 'Get activity feed' })
  @ApiResponse({ status: 200, description: 'Activity feed' })
  async getActivityFeed() {
    return this.dashboardService.getActivityFeed()
  }
}