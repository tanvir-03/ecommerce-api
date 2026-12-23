import { Request, Response } from 'express';
import * as orderRepository from './order.repository';
import { archiveOldOrders } from './archive.service';

export const placeOrder = async (req: Request, res: Response) => {
    try {
        const { userId, productId, quantity, price } = req.body;
        const result = await orderRepository.createOrderTransaction(userId, productId, quantity, price);
        res.status(201).json({ message: 'Order placed successfully', result });
    } catch (error: any) {
        res.status(400).json({ error: error.message || 'Order failed' });
    }
};

export const getUserHistory = async (req: Request, res: Response) => {
    try {
        // Assert the type to 'string' and add the base-10 radix
        const userId = parseInt(req.params.userId as string, 10);
        
        if (isNaN(userId)) {
            return res.status(400).json({ error: 'Invalid user ID' });
        }

        const history = await orderRepository.getOrderHistory(userId);
        res.json({ source: 'PostgreSQL Replica', data: history });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to fetch history' });
    }
};

export const archiveOrders = async (req: Request, res: Response) => {
    try {
        await archiveOldOrders();
        res.json({ message: 'Archiving process completed. Check server console.' });
    } catch (error: any) {
        res.status(500).json({ error: 'Archiving failed' });
    }
};