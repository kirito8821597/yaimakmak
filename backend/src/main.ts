import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { AppModule } from './app.module'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import helmet from 'helmet'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter'
import { Logger } from 'winston'
import { createLogger } from './common/logger'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const logger: Logger = createLogger()
  
  app.useLogger(logger)
  app.use(helmet())
  app.use(compression())
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  })
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      message: {
        statusCode: 429,
        message: 'Too many requests, please try again later.',
      },
    }),
  )
  app.setGlobalPrefix('api')
  app.useGlobalFilters(new AllExceptionsFilter())
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  )
  
  const config = new DocumentBuilder()
    .setTitle('Warehouse For You API')
    .setDescription('Warehouse Management System API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Roles', 'Role management endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Suppliers', 'Supplier management endpoints')
    .addTag('Customers', 'Customer management endpoints')
    .addTag('Products', 'Product management endpoints')
    .addTag('Inventory', 'Inventory management endpoints')
    .addTag('Purchase Orders', 'Purchase order management endpoints')
    .addTag('Sales Orders', 'Sales order management endpoints')
    .addTag('Reports', 'Report endpoints')
    .addTag('Dashboard', 'Dashboard and analytics endpoints')
    .addTag('Health', 'Health check endpoint')
    .build()
  
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api/docs', app, document)
  
  const port = process.env.PORT ? Number(process.env.PORT) : 3000
  await app.listen(port)
  
  logger.info(`Application is running on: http://localhost:${port}/api`)
  logger.info(`Swagger documentation: http://localhost:${port}/api/docs`)
}

bootstrap()