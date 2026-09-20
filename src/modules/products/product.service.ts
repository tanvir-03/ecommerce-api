import { redisClient } from '../../config/redis';
import { replicaDb } from '../../config/database';

export const getTrendingProducts = async () => {
    const cacheKey = 'products:trending';
    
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