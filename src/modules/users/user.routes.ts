import { Router } from 'express';
import {
    register,
    login,
    listUsers,
    getUser,
    updateUser,
    deleteUser,
    getShardTest,
    insertShardTest
} from './user.controller';

const router = Router();
router.post('/register', register);
router.post('/login', login);
router.get('/', listUsers);
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.post('/shard/insert', insertShardTest);
router.get('/shard/:region', getShardTest);
export default router;
