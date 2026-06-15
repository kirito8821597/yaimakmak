import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class StorefrontService {
  constructor(private prisma: PrismaService) {}

  private getDiscount(priceSell: number, originalPrice: number) {
    if (!originalPrice || originalPrice <= priceSell) return 0
    return Math.round(((originalPrice - priceSell) / originalPrice) * 100)
  }

  private getRating(productId: number) {
    return Number((4.4 + (productId % 7) / 10).toFixed(1))
  }

  private getSoldCount(productId: number, soldCount = 0) {
    return productId * 128 + 37 + soldCount
  }

  private getCategory(productName: string) {
    const name = productName.toLowerCase()
    if (name.includes('น้ำ') || name.includes('ดื่ม') || name.includes('อัดลม')) return 'เครื่องดื่ม'
    if (name.includes('ขนม') || name.includes('ขนมปัง') || name.includes('อาหาร')) return 'อาหารและขนม'
    if (name.includes('สบู่') || name.includes('แชมพู') || name.includes('ยาสีฟัน')) return 'ของใช้ส่วนตัว'
    if (name.includes('ปากกา') || name.includes('สมุด') || name.includes('ดินสอ')) return 'เครื่องเขียน'
    if (name.includes('กระดาษ') || name.includes('น้ำยา') || name.includes('ผงซัก')) return 'ของใช้ในบ้าน'
    return 'ของใช้ในบ้าน'
  }

  private normalizeSearch(value?: string) {
    return value?.trim().toLowerCase() || ''
  }

  private mapProduct(product: any, stockMap: Map<number, number>, soldMap: Map<number, number>) {
    const originalPrice = Math.round(Number(product.price_sell) * 1.2)

    return {
      id: product.id,
      name: product.product_name,
      brand: product.brand_name,
      category: product.category || this.getCategory(product.product_name),
      description: product.description,
      features: product.features,
      specifications: product.specifications,
      warranty: product.warranty_info,
      packageContents: product.package_contents,
      videoUrl: product.video_url,
      sku: product.sku,
      slug: `${product.id}-${product.product_name}`,
      image: product.image_url,
      images: product.productImages?.map((image: any) => image.image_url) || [],
      price: Number(product.price_sell),
      originalPrice: Number(originalPrice),
      discount: this.getDiscount(Number(product.price_sell), Number(originalPrice)),
      unit: product.unit_name,
      stock: stockMap.get(product.id) || 0,
      rating: this.getRating(product.id),
      soldCount: this.getSoldCount(product.id, Number(soldMap.get(product.id) || 0)),
      freeShipping: true,
      isFeatured: product.is_featured || false,
      supplier: product.supplier
        ? {
            id: product.supplier.id,
            name: product.supplier.supplier_name,
          }
        : null,
      createdAt: product.createdAt,
    }
  }

  async getCategories() {
    const products = await this.prisma.products.findMany({
      select: { product_name: true },
    })

    const categories = new Set(['ทั้งหมด'])
    products.forEach((product) => categories.add(this.getCategory(product.product_name)))

    return Array.from(categories)
  }

  async getBrands() {
    return this.prisma.suppliers.findMany({
      orderBy: { supplier_name: 'asc' },
      take: 12,
    })
  }

  async getProducts(params: {
    search?: string
    category?: string
    sort?: string
    limit?: number
    page?: number
  }) {
    const products = await this.getAllProducts(params)
    const total = products.length
    const limit = Math.min(params.limit || 20, 100)
    const page = Math.max(params.page || 1, 1)
    const skip = (page - 1) * limit

    return {
      data: products.slice(skip, skip + limit),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  async getProduct(id: number) {
    const products = await this.getAllProducts({})
    const product = products.find((item) => item.id === id)

    if (!product) {
      throw new NotFoundException('Product not found')
    }

    return product
  }

  private async getAllProducts(params: {
    search?: string
    category?: string
    sort?: string
  }) {
    const search = this.normalizeSearch(params.search)
    const category = params.category || 'ทั้งหมด'
    const sort = params.sort || 'best'

    const products = await this.prisma.products.findMany({
      include: {
        supplier: true,
        productImages: {
          orderBy: { sort_order: 'asc' },
        },
      },
      orderBy: {
        id: 'asc',
      },
    })

    const productIds = products.map((product) => product.id)
    const inventoryByProduct = await this.prisma.inventory.groupBy({
      by: ['product_id'],
      _sum: { quantity: true },
      where: productIds.length ? { product_id: { in: productIds } } : undefined,
    })

    const soldByProduct = await this.prisma.order_Details.groupBy({
      by: ['product_id'],
      _sum: { qty: true },
    })

    const stockMap = new Map(inventoryByProduct.map((item) => [item.product_id, item._sum.quantity || 0]))
    const soldMap = new Map(soldByProduct.map((item) => [item.product_id, item._sum.qty || 0]))

    let filtered = products.filter((product) => {
      const haystack = [
        product.product_name,
        product.sku || '',
        product.supplier?.supplier_name || '',
        product.category || this.getCategory(product.product_name),
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch = !search || haystack.includes(search)
      const matchesCategory = category === 'ทั้งหมด' || this.getCategory(product.product_name) === category

      return matchesSearch && matchesCategory
    })

    return [...filtered].sort((a, b) => {
      const aSold = this.getSoldCount(a.id, Number(soldMap.get(a.id) || 0))
      const bSold = this.getSoldCount(b.id, Number(soldMap.get(b.id) || 0))
      const aRating = this.getRating(a.id)
      const bRating = this.getRating(b.id)

      if (sort === 'new') return b.id - a.id
      if (sort === 'priceAsc') return a.price_sell - b.price_sell
      if (sort === 'priceDesc') return b.price_sell - a.price_sell
      if (sort === 'rating') return bRating - aRating
      return bSold - aSold
    }).map((product) => this.mapProduct(product, stockMap, soldMap))
  }

  async createOrder(orderDto: any, userId: number) {
    if (!orderDto.orderDetails?.length) {
      throw new BadRequestException('Order details are required')
    }

    const productIds = orderDto.orderDetails.map((detail: any) => detail.product_id)
    const products = await this.prisma.products.findMany({
      where: { id: { in: productIds } },
    })

    if (products.length !== productIds.length) {
      throw new NotFoundException('Product not found')
    }

    const productMap = new Map(products.map((product) => [product.id, product]))
    const inventories = await this.prisma.inventory.findMany({
      where: {
        product_id: { in: productIds },
        location: 'main',
      },
    })
    const inventoryMap = new Map(inventories.map((inventory) => [inventory.product_id, inventory]))

    for (const detail of orderDto.orderDetails) {
      const product = productMap.get(detail.product_id)
      const inventory = inventoryMap.get(detail.product_id)

      if (!product) {
        throw new NotFoundException(`Product #${detail.product_id} not found`)
      }

      if (!inventory || inventory.quantity < detail.qty) {
        throw new ConflictException(`Insufficient inventory for product "${product.product_name}"`)
      }
    }

    const preparedDetails = orderDto.orderDetails.map((detail: any) => {
      const product = productMap.get(detail.product_id)
      return {
        product_id: detail.product_id,
        qty: detail.qty,
        unit_snapshot: product.unit_name,
        price_snapshot: product.price_sell,
        subtotal: detail.qty * product.price_sell,
      }
    })

    const totalAmount = preparedDetails.reduce((sum: number, detail: any) => sum + detail.subtotal, 0)
    const orderNumber = this.generateOrderNumber()

    let customer = await this.prisma.customers.findFirst({
      where: { customer_name: orderDto.customerName },
    })

    if (!customer) {
      customer = await this.prisma.customers.create({
        data: {
          customer_name: orderDto.customerName,
          phone: orderDto.phone,
          email: orderDto.email || null,
          address: orderDto.address,
        },
      })
    }

    const salesOrder = await this.prisma.$transaction(async (tx) => {
      const order = await tx.sales_Orders.create({
        data: {
          customer_id: customer.id,
          user_id: userId,
          order_number: orderNumber,
          order_date: new Date(),
          total_amount: totalAmount,
          status: 'pending',
          orderDetails: {
            create: preparedDetails,
          },
        },
        include: {
          customer: true,
          user: true,
          orderDetails: {
            include: {
              product: true,
            },
          },
        },
      })

      for (const detail of orderDto.orderDetails) {
        await tx.inventory.updateMany({
          where: {
            product_id: detail.product_id,
            location: 'main',
          },
          data: {
            quantity: {
              decrement: detail.qty,
            },
          },
        })
      }

      return order
    })

    return this.getOrderTracking(orderNumber)
  }

  async getMyOrders(userId: number) {
    const orders = await this.prisma.sales_Orders.findMany({
      where: { user_id: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true,
        orderDetails: {
          include: {
            product: true,
          },
        },
      },
    })

    return orders.map((order) => ({
      id: order.id,
      orderNumber: order.order_number,
      status: order.status,
      totalAmount: order.total_amount,
      createdAt: order.createdAt,
      items: order.orderDetails.map((detail) => ({
        productName: detail.product.product_name,
        qty: detail.qty,
        price: detail.price_snapshot,
        subtotal: detail.subtotal,
      })),
    }))
  }

  async getOrderTracking(orderNumber: string) {
    const order = await this.prisma.sales_Orders.findUnique({
      where: { order_number: orderNumber },
      include: {
        customer: true,
        user: true,
        orderDetails: {
          include: {
            product: true,
          },
        },
      },
    })

    if (!order) {
      throw new NotFoundException('Order not found')
    }

    const statusRank = {
      pending: 0,
      paid: 1,
      shipping: 2,
      delivered: 3,
    }
    const currentRank = statusRank[order.status] ?? 0
    const baseDate = order.createdAt

    const addHours = (hours: number) => new Date(baseDate.getTime() + hours * 60 * 60 * 1000).toISOString()

    const steps = [
      {
        status: 'pending',
        label: 'ยืนยันคำสั่งซื้อ',
        description: 'ระบบได้รับคำสั่งซื้อแล้ว',
        date: baseDate.toISOString(),
        done: currentRank >= 0,
      },
      {
        status: 'paid',
        label: 'ชำระเงินสำเร็จ',
        description: 'รอร้านค้าจัดเตรียมสินค้า',
        date: addHours(1),
        done: currentRank >= 1,
      },
      {
        status: 'shipping',
        label: 'อยู่ระหว่างจัดส่ง',
        description: 'พัสดุกำลังถูกจัดส่ง',
        date: addHours(6),
        done: currentRank >= 2,
      },
      {
        status: 'delivered',
        label: 'จัดส่งสำเร็จ',
        description: 'ผู้รับได้รับสินค้าแล้ว',
        date: addHours(24),
        done: currentRank >= 3,
      },
    ]

    return {
      orderNumber: order.order_number,
      status: order.status,
      totalAmount: order.total_amount,
      customer: order.customer,
      items: order.orderDetails.map((detail) => ({
        productName: detail.product.product_name,
        qty: detail.qty,
        price: detail.price_snapshot,
        subtotal: detail.subtotal,
      })),
      trackingSteps: steps,
      createdAt: order.createdAt,
    }
  }

  private generateOrderNumber(): string {
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    return `WFY${year}-${random}`
  }
}
