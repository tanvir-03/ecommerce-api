import express from 'express';
import cors from 'cors';
import { connectRedis } from './config/redis';
import userRoutes from './modules/users/user.routes';
import orderRoutes from './modules/orders/order.routes';
import productRoutes from './modules/products/product.routes';

const app = express();
app.use(cors());
app.use(express.json());

const startServer = async () => {
    try {
        await connectRedis();
        
        // Register Routes
        app.use('/api/users', userRoutes);
        app.use('/api/orders', orderRoutes);
        app.use('/api/products', productRoutes);

        app.listen(3000, () => {
            console.log('Server running on http://localhost:3000');
        });
    } catch (error) {
        console.error('Failed to start server:', error);
    }
};

startServer();