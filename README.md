# Warehouse for You — Database Schema

This repository contains the Warehouse for You database schema and schema-focused source code.

The schema is defined in `schema.dbml` and visualized in `schema.dbdiagram` for a SQLite inventory and order management system.

## Database Schema

### Tables

- Roles
  - id: integer, primary key, auto-increment
  - role_name: string, required, unique
  - createdAt, updatedAt: timestamps

- Users
  - id: integer, primary key, auto-increment
  - username: string, required, unique
  - password: string, required
  - role_id: integer, required
  - createdAt, updatedAt: timestamps

- Suppliers
  - id: integer, primary key, auto-increment
  - supplier_name: string, required
  - contact_number: string
  - email: string, unique
  - address: text
  - createdAt, updatedAt: timestamps

- Customers
  - id: integer, primary key, auto-increment
  - customer_name: string, required
  - phone: string
  - email: string, unique
  - address: text
  - createdAt, updatedAt: timestamps

- Products
  - id: integer, primary key, auto-increment
  - product_name: string, required
  - unit_name: string, required
  - price_buy: decimal(10,2), required, default 0
  - price_sell: decimal(10,2), required, default 0
  - supplier_id: integer, required
  - sku: string, unique
  - image_url: string
  - createdAt, updatedAt: timestamps

- Inventory
  - id: integer, primary key, auto-increment
  - product_id: integer, required
  - quantity: integer, required, default 0
  - location: string, required, default 'main'
  - createdAt, updatedAt: timestamps

- PurchaseOrders
  - id: integer, primary key, auto-increment
  - po_number: string, required, unique
  - supplier_id: integer, required
  - user_id: integer, required
  - order_date: timestamp, required
  - expected_date: timestamp
  - total_amount: decimal(12,2), required, default 0
  - status: string, default 'pending'
  - createdAt, updatedAt: timestamps

- PurchaseOrderItems
  - id: integer, primary key, auto-increment
  - po_id: integer, required
  - product_id: integer, required
  - quantity: integer, required
  - unit_price: decimal(10,2), required
  - subtotal: decimal(12,2), required
  - createdAt, updatedAt: timestamps

- Sales_Orders
  - id: integer, primary key, auto-increment
  - order_number: string, required, unique
  - order_date: timestamp, required
  - customer_id: integer, required
  - user_id: integer, required
  - total_amount: decimal(12,2), required, default 0
  - status: string, default 'pending'
  - createdAt, updatedAt: timestamps

- Order_Details
  - id: integer, primary key, auto-increment
  - order_id: integer, required
  - product_id: integer, required
  - qty: integer, required
  - unit_snapshot: string, required
  - price_snapshot: decimal(10,2), required
  - subtotal: decimal(12,2), required
  - createdAt, updatedAt: timestamps

## Relationships

- Roles → Users (1-to-many)
- Suppliers → Products (1-to-many)
- Suppliers → PurchaseOrders (1-to-many)
- Users → PurchaseOrders (1-to-many)
- Users → Sales_Orders (1-to-many)
- Customers → Sales_Orders (1-to-many)
- Products → Inventory (1-to-many)
- PurchaseOrders → PurchaseOrderItems (1-to-many)
- Products → PurchaseOrderItems (1-to-many)
- Sales_Orders → Order_Details (1-to-many)
- Products → Order_Details (1-to-many)

## Source Code

Relevant schema-aligned source files are in `src/database` and `src/models`.

- `src/database/index.js` — SQLite database connector
- `src/models` — Sequelize models for the database schema

## Schema Files

- `schema.dbml` — schema definition
- `schema.dbdiagram` — diagram layout and relationship metadata

* Inventory Accuracy Reports

---

## 🗄️ Database Design

### Users

```javascript
{
  id,
  username,
  email,
  password,
  role,
  createdAt,
  updatedAt
}
```

### Products

```javascript
{
  id,
  productName,
  description,
  categoryId,
  costPrice,
  sellingPrice,
  quantity,
  unit,
  createdAt,
  updatedAt
}
```

### Suppliers

```javascript
{
  id,
  supplierName,
  contactPerson,
  phone,
  email,
  address,
  createdAt,
  updatedAt
}
```

### Purchase Orders

```javascript
{
  id,
  poNumber,
  supplierId,
  totalAmount,
  status,
  createdAt,
  updatedAt
}
```

### Sales Orders

```javascript
{
  id,
  soNumber,
  customerName,
  totalAmount,
  status,
  createdAt,
  updatedAt
}
```

### Inventory

```javascript
{
  id,
  productId,
  quantity,
  location,
  lastUpdated
}
```

---

## 🔐 Authentication & Authorization

The system uses JWT (JSON Web Token) authentication.

### User Roles

#### Admin

* Manage Users
* Manage Products
* Manage Suppliers
* Manage Inventory
* Access Reports
* Configure System

#### Staff

* Process Purchases
* Process Sales
* Manage Inventory
* Generate Reports

---

## 🛠 Technologies Used

### Frontend

* HTML5
* CSS3
* JavaScript
* Bootstrap / Tailwind CSS
* EJS / React

### Backend

* Node.js
* Express.js
* Sequelize ORM
* REST API

### Database

* MySQL
* PostgreSQL
* SQLite (Development)

### DevOps

* Docker
* Docker Compose
* Git & GitHub
* Postman

---

## 🐳 Docker Support

### Build Container

```bash
docker-compose build
```

### Run Application

```bash
docker-compose up -d
```

### Stop Application

```bash
docker-compose down
```

---

## 📊 Reports Available

* Daily Sales Report
* Monthly Sales Report
* Purchase Report
* Inventory Report
* Stock Movement Report
* Inventory Accuracy Report
* Supplier Performance Report

---

## 🚀 Future Enhancements

* Barcode Scanner Integration
* QR Code Product Tracking
* Mobile Application
* Multi-Warehouse Support
* AI Demand Forecasting
* Automated Reorder System
* Business Intelligence Dashboard

---

## 📄 License

MIT License

Copyright (c) 2026 Warehouse for You Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software.

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.

---

## 👨‍💻 Development Team

Project Name:
Warehouse for You

Project Type:
Retail Warehouse Management System

Academic Year:
2026

Development Team:

* Project Manager
* Full Stack Developer
* Frontend Developer
* Backend Developer
* Database Administrator
* System Analyst

---

## 📚 Documentation

The project documentation includes:

* Software Requirement Specification (SRS)
* Data Flow Diagram (DFD)
* Entity Relationship Diagram (ERD)
* Use Case Diagram
* Activity Diagram
* System Architecture Diagram
* User Manual
* Installation Manual

---

## 📞 Support

For technical issues or project inquiries:

Email: [support@warehouseforyou.com](mailto:support@warehouseforyou.com)

GitHub Repository:
https://github.com/warehouse-for-you

---

Version: 1.0.0

Last Updated: May 2026

Warehouse for You © 2026
