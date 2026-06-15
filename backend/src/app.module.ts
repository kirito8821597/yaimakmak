import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { ConfigModule } from '@nestjs/config'
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { RolesModule } from './roles/roles.module'
import { UserModule } from './user/user.module'
import { SuppliersModule } from './suppliers/suppliers.module'
import { CustomersModule } from './customers/customers.module'
import { ProductModule } from './product/product.module'
import { InventoryModule } from './inventory/inventory.module'
import { PurchaseOrdersModule } from './purchase-orders/purchase-orders.module'
import { SalesOrdersModule } from './sales-orders/sales-orders.module'
import { ReportsModule } from './reports/reports.module'
import { DashboardModule } from './dashboard/dashboard.module'
import { AdminModule } from './admin/admin.module'
import { HealthModule } from './health/health.module'
import { StorefrontModule } from './storefront/storefront.module'
import { ReviewsModule } from './reviews/reviews.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }]),
    PrismaModule,
    AuthModule,
    RolesModule,
    UserModule,
    SuppliersModule,
    CustomersModule,
    ProductModule,
    InventoryModule,
    PurchaseOrdersModule,
    SalesOrdersModule,
    AdminModule,
    ReportsModule,
    DashboardModule,
    StorefrontModule,
    HealthModule,
    ReviewsModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
