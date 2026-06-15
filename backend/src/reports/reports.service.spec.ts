import { Test, TestingModule } from '@nestjs/testing'
import { ReportsService } from './reports.service'
import { PrismaService } from '../prisma/prisma.service'

describe('ReportsService', () => {
  let reportsService: ReportsService

  const mockPrismaService = {
    sales_Orders: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
    },
    order_Details: {
      groupBy: jest.fn(),
    },
    products: {
      findUnique: jest.fn(),
    },
    inventory: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
    },
    purchaseOrders: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
    },
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile()

    reportsService = module.get<ReportsService>(ReportsService)
  })

  it('should be defined', () => {
    expect(reportsService).toBeDefined()
  })

  it('should return inventory report', async () => {
    mockPrismaService.inventory.findMany.mockResolvedValue([
      { id: 1, product_id: 1, quantity: 5, product: { id: 1, product_name: 'Product 1' } },
      { id: 2, product_id: 2, quantity: 15, product: { id: 2, product_name: 'Product 2' } },
    ])

    const result = await reportsService.getInventoryReport()

    expect(result.totalItems).toBe(2)
    expect(result.lowStockItems.length).toBe(1)
    expect(result.outOfStockItems.length).toBe(0)
  })
})