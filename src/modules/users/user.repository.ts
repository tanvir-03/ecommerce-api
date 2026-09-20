import { primaryDb, replicaDb } from '../../config/database';

export const createUser = async (email: string, passwordHash: string, region: string) => {
    // Parameterized query: $1, $2, $3 prevent SQL injection
    const sql = `
        INSERT INTO "Users" (email, "passwordHash", region) 
        VALUES ($1, $2, $3) 
        RETURNING id, email, region, "totalSpent"
    `;
    const result = await primaryDb.query(sql, [email, passwordHash, region]);
    return result.rows[0];
};

export const getUserByEmail = async (email: string) => {
    // Read operations can be routed to the Replica database
    const sql = `SELECT * FROM "Users" WHERE email = $1`;
    const result = await replicaDb.query(sql, [email]);
    return result.rows[0];
};