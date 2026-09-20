import { Pool } from 'pg';
import dotenv from 'dotenv';
import { primaryDb } from './database';
dotenv.config();

const setupShards = async () => {
    try {
        const dbs = ['shop_us', 'shop_eu'];

        // 1. Create the physical databases
        for (const db of dbs) {
            try {
                await primaryDb.query(`CREATE DATABASE ${db}`);
                console.log(`Created database: ${db}`);
            } catch (e: any) {
                if (e.code === '42P04') console.log(`Database ${db} already exists.`);
                else throw e;
            }
        }

        // 2. Create the tables inside those specific databases
        for (const db of dbs) {
            const shardPool = new Pool({
                host: 'localhost',
                port: parseInt(process.env.PRIMARY_DB_PORT as string, 10),
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: db,
            });

            // 2. Recreate with the exact matching schema
            await shardPool.query(`
                CREATE TABLE "Users" (
                    "id" SERIAL PRIMARY KEY,
                    "email" VARCHAR(255) UNIQUE NOT NULL,
                    "passwordHash" VARCHAR(255) NOT NULL,
                    "role" VARCHAR(50) DEFAULT 'customer',
                    "region" VARCHAR(10) NOT NULL,
                    "totalSpent" DECIMAL(10, 2) DEFAULT 0.00,
                    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);

            console.log(`Created exact "Users" table in shard: ${db}`);
            await shardPool.end();
        }

        console.log('Shard setup complete!');
        process.exit(0);
    } catch (err) {
        console.error('Failed to setup shards:', err);
        process.exit(1);
    }
};

setupShards();