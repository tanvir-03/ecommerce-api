import { Pool } from 'pg';
import dotenv from 'dotenv';

// Load environment variables from the .env file
dotenv.config();

// Primary Database for INSERT, UPDATE, DELETE
export const primaryDb = new Pool({
    host: process.env.PRIMARY_DB_HOST || 'localhost',
    port: parseInt(process.env.PRIMARY_DB_PORT as string, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// Replica Database for SELECT only
export const replicaDb = new Pool({
    host: process.env.REPLICA_DB_HOST || 'localhost',
    port: parseInt(process.env.REPLICA_DB_PORT as string, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

primaryDb.on('connect', () => console.log('Connected to Primary DB'));
replicaDb.on('connect', () => console.log('Connected to Replica DB'));