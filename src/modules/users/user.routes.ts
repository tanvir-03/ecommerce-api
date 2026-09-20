import { Router } from 'express';
import { register, login, getShardTest, insertShardTest } from './user.controller';

const router = Router();
router.post('/register', register);
router.post('/login', login);
router.post('/shard/insert', insertShardTest);
router.get('/shard/:region', getShardTest);
export default router;