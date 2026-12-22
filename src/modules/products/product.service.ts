import { redisClient } from '../../config/redis';
import { primaryDb, replicaDb } from '../../config/database';

const TRENDING_CACHE_KEY = 'products:trending';

const clearTrendingCache = async () => {
    if (redisClient.isReady) {
        await redisClient.del(TRENDING_CACHE_KEY);
    }
};

export const getTrendingProducts = async () => {
    const cacheKey = TRENDING_CACHE_KEY;

    // 1. Check the Redis Cache
    const cachedData = await redisClient.get(cacheKey);

    if (cachedData) {
        // Cache HIT: Return instantly
        return {
            source: 'Redis Cache',
            data: JSON.parse(cachedData)
        };
    }

    // 2. Cache MISS: Query the Database (using the Replica for reads)
    const sql = `SELECT * FROM "Products" ORDER BY "stockCount" DESC LIMIT 10`;
    const result = await replicaDb.query(sql);
    const products = result.rows;

    // 3. Save to Cache for future requests (Expires in 60 seconds)
    await redisClient.setEx(cacheKey, 60, JSON.stringify(products));

    return {
        source: 'PostgreSQL Database',
        data: products
    };
};

export const getAllProducts = async () => {
    // Use primary DB for admin CRUD reads so changes are immediately visible
    const result = await primaryDb.query(
        `SELECT id, name, price, "stockCount" FROM "Products" ORDER BY id ASC`
    );
    return result.rows;
};

export const getProductById = async (id: number) => {
    const result = await primaryDb.query(
        `SELECT id, name, price, "stockCount" FROM "Products" WHERE id = $1`,
        [id]
    );
    return result.rows[0];
};

export const createProduct = async (name: string, price: number, stockCount: number) => {
    const result = await primaryDb.query(
        `INSERT INTO "Products" (name, price, "stockCount") VALUES ($1, $2, $3) RETURNING *`,
        [name, price, stockCount]
    );
    await clearTrendingCache();
    return result.rows[0];
};

export const updateProduct = async (id: number, name: string, price: number, stockCount: number) => {
    const result = await primaryDb.query(
        `UPDATE "Products" SET name = $1, price = $2, "stockCount" = $3 WHERE id = $4 RETURNING *`,
        [name, price, stockCount, id]
    );
    if (result.rows[0]) {
        await clearTrendingCache();
    }
    return result.rows[0];
};

export const deleteProduct = async (id: number) => {
    try {
        const result = await primaryDb.query(
            `DELETE FROM "Products" WHERE id = $1 RETURNING id`,
            [id]
        );
        if (result.rows[0]) {
            await clearTrendingCache();
        }
        return result.rows[0];
    } catch (error: any) {
        if (error.code === '23503') {
            throw new Error('Cannot delete product: it is referenced by existing orders');
        }
        throw error;
    }
};
