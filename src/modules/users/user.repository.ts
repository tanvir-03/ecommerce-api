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

export const getAllUsers = async () => {
    // Exclude passwordHash from admin listings; use primary for immediate consistency
    const sql = `
        SELECT id, email, role, region, "totalSpent", "createdAt"
        FROM "Users"
        ORDER BY id ASC
    `;
    const result = await primaryDb.query(sql);
    return result.rows;
};

export const getUserById = async (id: number) => {
    const sql = `
        SELECT id, email, role, region, "totalSpent", "createdAt"
        FROM "Users"
        WHERE id = $1
    `;
    const result = await primaryDb.query(sql, [id]);
    return result.rows[0];
};

export const updateUser = async (
    id: number,
    email: string,
    role: string,
    region: string,
    passwordHash?: string
) => {
    let result;
    if (passwordHash) {
        result = await primaryDb.query(
            `UPDATE "Users"
             SET email = $1, role = $2, region = $3, "passwordHash" = $4
             WHERE id = $5
             RETURNING id, email, role, region, "totalSpent", "createdAt"`,
            [email, role, region, passwordHash, id]
        );
    } else {
        result = await primaryDb.query(
            `UPDATE "Users"
             SET email = $1, role = $2, region = $3
             WHERE id = $4
             RETURNING id, email, role, region, "totalSpent", "createdAt"`,
            [email, role, region, id]
        );
    }
    return result.rows[0];
};

export const deleteUser = async (id: number) => {
    const result = await primaryDb.query(
        `DELETE FROM "Users" WHERE id = $1 RETURNING id`,
        [id]
    );
    return result.rows[0];
};
