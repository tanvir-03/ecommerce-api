import { primaryDb, replicaDb } from '../../config/database';

export const createOrderTransaction = async (userId: number, productId: number, quantity: number, price: number) => {
    const client = await primaryDb.connect();
    try {
        await client.query('BEGIN'); // Start Transaction

        const totalAmount = quantity * price;

        // 1. Create the Order
        const orderRes = await client.query(
            `INSERT INTO "Orders" ("userId", "totalAmount") VALUES ($1, $2) RETURNING id`,
            [userId, totalAmount]
        );
        const orderId = orderRes.rows[0].id;

        // 2. Create the Order Item
        await client.query(
            `INSERT INTO "OrderItems" ("orderId", "productId", quantity, "priceAtPurchase") VALUES ($1, $2, $3, $4)`,
            [orderId, productId, quantity, price]
        );

        // 3. Update the Denormalized totalSpent column on the User
        await client.query(
            `UPDATE "Users" SET "totalSpent" = "totalSpent" + $1 WHERE id = $2`,
            [totalAmount, userId]
        );

        await client.query('COMMIT'); // Save changes
        return { orderId, totalAmount };
    } catch (error) {
        await client.query('ROLLBACK'); // Undo everything if a step fails
        throw error;
    } finally {
        client.release();
    }
};

export const getOrderHistory = async (userId: number) => {
    // We route this heavy read to the Replica Database to protect the Primary
    const sql = `
        SELECT 
            o.id AS "orderId", 
            o."orderDate", 
            o."totalAmount", 
            o.status,
            json_agg(
                json_build_object(
                    'productId', oi."productId", 
                    'quantity', oi.quantity, 
                    'price', oi."priceAtPurchase"
                )
            ) AS items
        FROM "Orders" o
        JOIN "OrderItems" oi ON o.id = oi."orderId"
        WHERE o."userId" = $1
        GROUP BY o.id
        ORDER BY o."orderDate" DESC;
    `;
    const result = await replicaDb.query(sql, [userId]);
    return result.rows;
};
