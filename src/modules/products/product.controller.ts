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

export const listProducts = async (req: Request, res: Response) => {
    try {
        const products = await productService.getAllProducts();
        res.json({ data: products });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
};

export const getProduct = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid product ID' });

        const product = await productService.getProductById(id);
        if (!product) return res.status(404).json({ error: 'Product not found' });

        res.json({ data: product });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to fetch product' });
    }
};

export const createProduct = async (req: Request, res: Response) => {
    try {
        const { name, price, stockCount } = req.body;

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ error: 'Product name is required' });
        }
        if (isNaN(Number(price)) || Number(price) < 0) {
            return res.status(400).json({ error: 'Price must be a valid non-negative number' });
        }
        if (isNaN(Number(stockCount)) || Number(stockCount) < 0) {
            return res.status(400).json({ error: 'Stock count must be a valid non-negative number' });
        }

        const product = await productService.createProduct(
            name.trim(),
            Number(price),
            Number(stockCount)
        );
        res.status(201).json({ message: 'Product created', data: product });
    } catch (error: any) {
        res.status(400).json({ error: error.message || 'Failed to create product' });
    }
};

export const updateProduct = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid product ID' });

        const { name, price, stockCount } = req.body;

        if (!name || typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ error: 'Product name is required' });
        }
        if (isNaN(Number(price)) || Number(price) < 0) {
            return res.status(400).json({ error: 'Price must be a valid non-negative number' });
        }
        if (isNaN(Number(stockCount)) || Number(stockCount) < 0) {
            return res.status(400).json({ error: 'Stock count must be a valid non-negative number' });
        }

        const product = await productService.updateProduct(
            id,
            name.trim(),
            Number(price),
            Number(stockCount)
        );
        if (!product) return res.status(404).json({ error: 'Product not found' });

        res.json({ message: 'Product updated', data: product });
    } catch (error: any) {
        res.status(400).json({ error: error.message || 'Failed to update product' });
    }
};

export const deleteProduct = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'Invalid product ID' });

        const deleted = await productService.deleteProduct(id);
        if (!deleted) return res.status(404).json({ error: 'Product not found' });

        res.json({ message: 'Product deleted' });
    } catch (error: any) {
        res.status(400).json({ error: error.message || 'Failed to delete product' });
    }
};
