import { Router } from 'express';
import {
    getTrending,
    listProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct
} from './product.controller';

const router = Router();

router.get('/trending', getTrending);
router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
