import { Request, Response } from 'express';
import * as productService from './product.service';

export const getTrending = async (req: Request, res: Response) => {
    try {
        // Start a timer to show the execution speed
        const start = performance.now();
        
        const result = await productService.getTrendingProducts();
        
        const end = performance.now();
        const executionTimeMs = (end - start).toFixed(2);

        res.json({
            executionTime: `${executionTimeMs} ms`,
            source: result.source,
            data: result.data
        });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
};