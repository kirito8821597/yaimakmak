# Warehouse For You Backend

This backend directory is a new architecture scaffold based on the existing project schema files and backend design.

## Architecture

- Framework: NestJS
- Language: TypeScript
- ORM: Prisma
- Database: PostgreSQL
- Cache: Redis
- Storage: Cloudflare R2
- Queue: BullMQ
- Authentication: JWT
- Validation: class-validator

## Folder structure

```
backend/src/

├── main.ts
├── app.module.ts
├── modules/
├── auth/
├── users/
├── addresses/
├── categories/
├── brands/
├── products/
├── product-variants/
├── product-images/
├── carts/
├── orders/
├── order-items/
├── payments/
├── shipping/
├── reviews/
├── favorites/
├── coupons/
├── notifications/
├── uploads/
└── admin/
    ├── common/
    ├── guards/
    ├── interceptors/
    ├── decorators/
    ├── pipes/
    ├── filters/
    └── exceptions/

backend/src/config/
├── database.config.ts
├── redis.config.ts
├── jwt.config.ts
└── storage.config.ts

backend/src/prisma/
├── schema.prisma
├── prisma.service.ts
└── prisma.module.ts
```

## About this scaffold

This backend folder is intended as the new service architecture for the project. It is built from the relational schema in `schema.dbml` and `schema.dbdiagram`, and the backend architecture description in `Structure/03_BACKEND_ARCHITECTURE.txt`.

The existing `src/` folder remains the legacy Express/Mongoose implementation for now. The new backend will use Prisma to model the relational database and provide a clearer migration path.
