-- src/config/schema.sql

CREATE TABLE IF NOT EXISTS "Users" (
    "id" SERIAL PRIMARY KEY,
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(50) DEFAULT 'customer',
    "region" VARCHAR(10) NOT NULL,
    "totalSpent" DECIMAL(10, 2) DEFAULT 0.00,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Products" (
    "id" SERIAL PRIMARY KEY,
    "name" VARCHAR(255) NOT NULL,
    "price" DECIMAL(10, 2) NOT NULL,
    "stockCount" INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "Orders" (
    "id" SERIAL PRIMARY KEY,
    "userId" INT NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
    "orderDate" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "status" VARCHAR(50) DEFAULT 'pending',
    "totalAmount" DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS "OrderItems" (
    "id" SERIAL PRIMARY KEY,
    "orderId" INT NOT NULL REFERENCES "Orders"("id") ON DELETE CASCADE,
    "productId" INT NOT NULL REFERENCES "Products"("id") ON DELETE RESTRICT,
    "quantity" INT NOT NULL,
    "priceAtPurchase" DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS "ArchivedOrders" (LIKE "Orders" INCLUDING ALL);