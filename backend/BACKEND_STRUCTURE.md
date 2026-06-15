# Backend Structure - Warehouse Management System

## Overview
This NestJS backend implements a complete warehouse management system based on the provided database schema. The system handles roles, users, suppliers, customers, products, inventory, purchase orders, and sales orders.

## Project Structure

```
backend/
├── src/
│   ├── app.module.ts              # Main application module
│   ├── main.ts                    # Application entry point
│   ├── prisma/                    # Prisma ORM module
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   │
│   ├── roles/                     # Roles management module
│   │   ├── roles.module.ts
│   │   ├── roles.controller.ts
│   │   ├── roles.service.ts
│   │   ├── entities/
│   │   │   └── role.entity.ts
│   │   └── dto/
│   │       ├── create-role.dto.ts
│   │       └── update-role.dto.ts
│   │
│   ├── user/                      # User management module
│   │   ├── user.module.ts
│   │   ├── user.controller.ts
│   │   ├── user.service.ts
│   │   ├── entities/
│   │   │   └── user.entity.ts
│   │   └── dto/
│   │       ├── create-user.dto.ts
│   │       └── update-user.dto.ts
│   │
│   ├── suppliers/                 # Suppliers module
│   │   ├── suppliers.module.ts
│   │   ├── suppliers.controller.ts
│   │   ├── suppliers.service.ts
│   │   ├── entities/
│   │   │   └── supplier.entity.ts
│   │   └── dto/
│   │       ├── create-supplier.dto.ts
│   │       └── update-supplier.dto.ts
│   │
│   ├── customers/                 # Customers module
│   │   ├── customers.module.ts
│   │   ├── customers.controller.ts
│   │   ├── customers.service.ts
│   │   ├── entities/
│   │   │   └── customer.entity.ts
│   │   └── dto/
│   │       ├── create-customer.dto.ts
│   │       └── update-customer.dto.ts
│   │
│   ├── product/                   # Products module
│   │   ├── product.module.ts
│   │   ├── product.controller.ts
│   │   ├── product.service.ts
│   │   ├── entities/
│   │   │   └── product.entity.ts
│   │   └── dto/
│   │       ├── create-product.dto.ts
│   │       └── update-product.dto.ts
│   │
│   ├── inventory/                 # Inventory management module
│   │   ├── inventory.module.ts
│   │   ├── inventory.controller.ts
│   │   ├── inventory.service.ts
│   │   ├── entities/
│   │   │   └── inventory.entity.ts
│   │   └── dto/
│   │       ├── create-inventory.dto.ts
│   │       └── update-inventory.dto.ts
│   │
│   ├── purchase-orders/           # Purchase orders module
│   │   ├── purchase-orders.module.ts
│   │   ├── purchase-orders.controller.ts
│   │   ├── purchase-orders.service.ts
│   │   ├── entities/
│   │   │   └── purchase-order.entity.ts
│   │   └── dto/
│   │       ├── create-purchase-order.dto.ts
│   │       └── update-purchase-order.dto.ts
│   │
│   └── sales-orders/              # Sales orders module
│       ├── sales-orders.module.ts
│       ├── sales-orders.controller.ts
│       ├── sales-orders.service.ts
│       ├── entities/
│       │   └── sales-order.entity.ts
│       └── dto/
│           ├── create-sales-order.dto.ts
│           └── update-sales-order.dto.ts
│
├── prisma/
│   └── schema.prisma              # Prisma database schema
├── .env.example                   # Environment variables example
├── package.json                   # Project dependencies
└── README.md                      # Project documentation
```

## API Endpoints

### Roles
- `GET /api/roles` - Get all roles
- `POST /api/roles` - Create a new role
- `GET /api/roles/:id` - Get a role by ID
- `PATCH /api/roles/:id` - Update a role
- `DELETE /api/roles/:id` - Delete a role

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user
- `GET /api/users/:id` - Get a user by ID
- `PATCH /api/users/:id` - Update a user
- `DELETE /api/users/:id` - Delete a user

### Suppliers
- `GET /api/suppliers` - Get all suppliers
- `POST /api/suppliers` - Create a new supplier
- `GET /api/suppliers/:id` - Get a supplier by ID
- `PATCH /api/suppliers/:id` - Update a supplier
- `DELETE /api/suppliers/:id` - Delete a supplier

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Create a new customer
- `GET /api/customers/:id` - Get a customer by ID
- `PATCH /api/customers/:id` - Update a customer
- `DELETE /api/customers/:id` - Delete a customer

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create a new product
- `GET /api/products/:id` - Get a product by ID
- `PATCH /api/products/:id` - Update a product
- `DELETE /api/products/:id` - Delete a product

### Inventory
- `GET /api/inventory` - Get all inventory records
- `POST /api/inventory` - Create a new inventory record
- `GET /api/inventory/:id` - Get inventory by ID
- `GET /api/inventory/product/:productId` - Get inventory by product
- `PATCH /api/inventory/:id` - Update inventory
- `DELETE /api/inventory/:id` - Delete inventory record

### Purchase Orders
- `GET /api/purchase-orders` - Get all purchase orders
- `POST /api/purchase-orders` - Create a new purchase order
- `GET /api/purchase-orders/:id` - Get a purchase order by ID
- `PATCH /api/purchase-orders/:id` - Update purchase order status
- `DELETE /api/purchase-orders/:id` - Delete a purchase order

### Sales Orders
- `GET /api/sales-orders` - Get all sales orders
- `POST /api/sales-orders` - Create a new sales order
- `GET /api/sales-orders/:id` - Get a sales order by ID
- `PATCH /api/sales-orders/:id` - Update sales order status
- `DELETE /api/sales-orders/:id` - Delete a sales order

## Key Features

### Automatic Functionality
1. **Password Hashing**: User passwords are automatically hashed using bcrypt
2. **Order Numbers**: Automatic generation of unique PO and INV numbers
3. **Inventory Management**: 
   - Automatic inventory updates when purchase orders are received
   - Automatic inventory deduction when sales orders are created
   - Inventory restoration when orders are cancelled
4. **Data Validation**: All inputs are validated using class-validator
5. **Error Handling**: Consistent error responses for different scenarios

### Business Rules
1. **Cascading Deletes**: Order items are automatically deleted when orders are deleted
2. **Referential Integrity**: Cannot delete entities with dependent records
3. **Status Constraints**: Only pending orders can be deleted
4. **Inventory Checks**: Sales orders verify sufficient inventory before creation
5. **Unique Constraints**: Email addresses, SKUs, order numbers must be unique

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

3. Generate Prisma client:
   ```bash
   npm run prisma:generate
   ```

4. Run database migrations:
   ```bash
   npm run prisma:migrate
   ```

5. Start the development server:
   ```bash
   npm run start:dev
   ```

## Testing Recommendations

1. **Unit Tests**: Test individual services with mocked dependencies
2. **Integration Tests**: Test API endpoints with a test database
3. **E2E Tests**: Test complete workflows (create supplier → create product → create PO → receive goods → create sales order)
4. **Edge Cases**: Test inventory constraints, duplicate prevention, cascade deletes

## Security Considerations

1. Add authentication middleware (JWT)
2. Implement role-based access control (RBAC)
3. Add rate limiting for API endpoints
4. Validate and sanitize all inputs
5. Use HTTPS in production
6. Implement audit logging for critical operations

## Performance Optimizations

1. Add database indexes for frequently queried fields
2. Implement pagination for list endpoints
3. Add caching for frequently accessed data
4. Optimize Prisma queries with proper includes
5. Consider database connection pooling