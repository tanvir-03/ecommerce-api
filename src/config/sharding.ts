import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const usShard = new Pool({
    host: process.env.PRIMARY_DB_HOST || 'localhost',
    port: parseInt(process.env.PRIMARY_DB_PORT as string, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'shop_us',
});

const euShard = new Pool({
    host: process.env.PRIMARY_DB_HOST || 'localhost',
    port: parseInt(process.env.PRIMARY_DB_PORT as string, 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'shop_eu',
});

export const getDatabaseForUser = (region: string): Pool => {
    return region === 'EU' ? euShard : usShard;
};

export const insertUserIntoShard = async (email: string, region: string) => {
    const db = getDatabaseForUser(region);
    const dummyHash = '$2b$10$demoHashedPasswordString';

    const result = await db.query(
        `INSERT INTO "Users" (email, "passwordHash", region) VALUES ($1, $2, $3) RETURNING *`,
        [email, dummyHash, region],
    );
    return result.rows[0];
};

export const getUsersFromShard = async (region: string) => {
    const db = getDatabaseForUser(region);
    const result = await db.query(`SELECT * FROM "Users"`);
    return result.rows;
};

export const saveUser = async (email: string, region: string) => {
    const dbShard = getDatabaseForUser(region);
    const sql = `INSERT INTO "Users" (email, region) VALUES ($1, $2)`;
    await dbShard.query(sql, [email, region]);
};
