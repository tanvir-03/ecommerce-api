# E-Commerce Database Architecture Demo

A professional Node.js and TypeScript REST API built specifically to demonstrate enterprise-grade database scaling, optimization, and architectural concepts.

This project uses a simulated e-commerce order management system to showcase how high-traffic applications handle data redundancy, read/write splitting, high-speed caching, and horizontal sharding.

## 🚀 Database Concepts Demonstrated

1. **Normalization:** Data is strictly organized across `Users`, `Products`, `Orders`, and `OrderItems` tables using Foreign Keys to eliminate redundancy.
2. **Denormalization:** The `Users` table includes a `totalSpent` column, updated via SQL transactions during checkout, avoiding costly multi-table joins on profile reads.
3. **Use Read Replica:** Database connections are split. All writes route to a Primary PostgreSQL node, while heavy analytical reads route to a synchronized Replica node.
4. **Usage of Caching:** A Redis caching layer intercepts read-heavy endpoints, dropping response times from milliseconds to near-zero.
5. **Optimize Indexing Strategies:** Scripts demonstrate the application of B-Tree indexes on query-heavy columns to eliminate sequential table scans.
6. **Secure the Database:** Implements `bcrypt` password hashing and strictly utilizes parameterized queries to prevent SQL injection.
7. **Archive Old Data:** Includes logic to migrate historical, infrequently accessed records into isolated archive tables to keep the main tables fast.
8. **Sharding (Distributed Databases):** Demonstrates a "Shared-Nothing Architecture" by routing user data to physically isolated databases (`shop_us` and `shop_eu`) based on their geographic region.

## 🛠️ Tech Stack

* **Backend:** Node.js, Express.js, TypeScript
* **Frontend UI:** React, Vite, React Router DOM
* **Database Engine:** PostgreSQL (Bitnami Image with Master/Slave replication)
* **Caching Layer:** Redis
* **Infrastructure:** Docker & Docker Compose (with mapped volumes for data persistence)

---

## ⚙️ Getting Started

### Prerequisites

* Docker Desktop installed and running.
* Node.js (v18+) installed.
* Postman for API testing.

### 1. Environment Setup

Create a `.env` file in the root directory:

```env
DB_USER=
DB_PASSWORD=
DB_NAME=
PRIMARY_DB_PORT=
REPLICA_DB_PORT=
REDIS_URL=
PORT=

# Internal Database Replication
REPLICA_USER=
REPLICA_PASSWORD=

```

### 2. Spin Up the Infrastructure

Start the database and cache containers. Because we use Docker Volumes, your data will persist even if you shut the containers down.

```bash
docker-compose up -d

```

*Wait about 10-15 seconds for PostgreSQL to fully initialize the replication process on the first run.*

### 3. Install Dependencies & Build Databases

Install the packages, run the schema builder for the main databases, and run the setup script for the shard databases.

```bash
npm install
npx tsx src/config/migrate.ts
npx tsx src/config/setup-shards.ts

```

### 4. Start the Application

```bash
npx tsx watch src/index.ts

```

The API will be available at `http://localhost:3000`.

---

## 🖥️ Frontend UI

The `client/` directory contains a React + Vite UI that interacts with the API.

### 1. Install UI dependencies

```bash
cd client
npm install
```

### 2. Start the UI dev server

```bash
npm run dev
```

The UI will be available at `http://localhost:5173` (or the port Vite assigns). It calls the backend API at `http://localhost:3000`.

### 3. Test using the UI

Use the browser-based UI to exercise the architecture end-to-end:

| Feature | UI Action | What to verify |
|---------|-----------|----------------|
| Security & Transactions | Register a user, create a product, place an order | Password hashed via `bcrypt`; order created in a SQL transaction; `totalSpent` denormalized |
| Read Replica | View order history | Response states `"source": "PostgreSQL Replica"` |
| Redis Cache | View trending products | First load hits `"source": "PostgreSQL Database"`; reload hits `"source": "Redis Cache"` |
| Data Archiving | Trigger archive | Old orders move from `Orders` to `ArchivedOrders` |
| Database Sharding | Insert users by region (US/EU) | Users routed to physically isolated `shop_us` / `shop_eu` databases |

---

## 🧪 How to Demo the Architecture

Use Postman to execute these requests in order to prove the architecture works as intended.

### Step 1: Security & Transactions (Primary DB)

**Register a User** (`POST /api/users/register`)
*(Demonstrates password hashing and parameterized queries)*

```json
{
    "email": "demo@example.com",
    "password": "securepassword123",
    "region": "US"
}

```

**Create a Product** (`POST /api/products`)

```json
{
    "name": "Mechanical Keyboard",
    "price": 120.00,
    "stockCount": 50
}

```

**Place an Order** (`POST /api/orders`)
*(Demonstrates SQL Transactions and Denormalization updating `totalSpent`)*

```json
{
    "userId": 1,
    "productId": 1,
    "quantity": 2,
    "price": 120.00
}

```

### Step 2: Test the Read Replica

**Get Order History** (`GET /api/orders/history/1`)

* **What to show:** The response JSON states `"source": "PostgreSQL Replica"`. This proves the heavy `JOIN` query was routed to Port 5435, protecting the Primary database from read strain.

### Step 3: Test the Redis Cache

**Get Trending Products** (`GET /api/products/trending`)

* **Request 1:** The response indicates `"source": "PostgreSQL Database"`. Note the execution time.
* **Request 2 (Immediate):** The response instantly flips to `"source": "Redis Cache"`. The execution time drops dramatically, proving the cache intercepted the request.

### Step 4: Test Data Archiving

1. **Insert Old Data:** Open pgAdmin and run `INSERT INTO "Orders" ("userId", "totalAmount", "orderDate") VALUES (1, 500.00, '2023-01-01 06:02:14.07172');`
2. **Trigger Archive:** Send a `POST` to `http://localhost:3000/api/orders/archive`
3. **What to show:** Check pgAdmin again. The 2023 order has been permanently moved from `"Orders"` to the `"ArchivedOrders"` table.

### Step 5: Test Database Sharding

**Insert into US Shard** (`POST /api/users/shard/insert`)

```json
{ 
    "email": "texas@example.com", 
    "region": "US" 
}

```

**Insert into EU Shard** (`POST /api/users/shard/insert`)

```json
{ 
    "email": "london@example.com", 
    "region": "EU" 
}

```

**Verify Physical Isolation:**

* Send `GET /api/users/shard/EU` -> Returns *only* the London user.
* Send `GET /api/users/shard/US` -> Returns *only* the Texas user.
* **What to show:** This proves the Node.js application layer is successfully routing data to completely separated physical databases (`shop_us` and `shop_eu`) based on geographic payload.