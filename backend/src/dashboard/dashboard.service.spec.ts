import { Test, TestingModule } from '@nestjs/testing'
import { DashboardService } from './dashboard.service'
import { PrismaService } from '../prisma/prisma.service'

describe('DashboardService', () => {
  let dashboardService: DashboardService

  const mockPrismaService = {
    products: { count: jest.fn() },
    customers: { count: jest.fn() },
    suppliers: { count: jest.fn() },
    users: { count: jest.fn() },
    sales_Orders: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
      groupBy: jest.fn(),
    },
    purchaseOrders: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
    },
    inventory: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
    },
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile()

    dashboardService = module.get<DashboardService>(DashboardService)
  })

  it('should be defined', () => {
    expect(dashboardService).toBeDefined()
  })

  it('should return dashboard summary', async () => {
    mockPrismaService.products.count.mockResolvedValue(10)
    mockPrismaService.customers.count.mockResolvedValue(5)
    mockPrismaService.suppliers.count.mockResolvedValue(3)
    mockPrismaService.users.count.mockResolvedValue(2)
    mockPrismaService.sales_Orders.aggregate.mockResolvedValue({ _sum: { total_amount: 1000 } })
    mockPrismaService.purchaseOrders.aggregate.mockResolvedValue({ _sum: { total_amount: 500 } })
    mockPrismaService.inventory.aggregate.mockResolvedValue({ _sum: { quantity: 100 } })

    const result = await dashboardService.getSummary()

    expect(result.totalProducts).toBe(10)
    expect(result.totalSales).toBe(1000)
    expect(result.totalInventory).toBe(100)
  })
})