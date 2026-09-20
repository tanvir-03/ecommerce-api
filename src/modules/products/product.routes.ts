import { Router, Request, Response } from 'express';
import { primaryDb } from '../../config/database';
import { getTrending } from './product.controller';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
    const { name, price, stockCount } = req.body;
    const result = await primaryDb.query(
        `INSERT INTO "Products" (name, price, "stockCount") VALUES ($1, $2, $3) RETURNING *`,
        [name, price, stockCount]
    );
    res.status(201).json(result.rows[0]);
});

router.get('/trending', getTrending);

export default router;