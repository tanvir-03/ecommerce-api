import { Router } from 'express';
import { placeOrder, getUserHistory, archiveOrders } from './order.controller';

const router = Router();
router.post('/', placeOrder);
router.get('/history/:userId', getUserHistory);
router.post('/archive', archiveOrders);

export default router;