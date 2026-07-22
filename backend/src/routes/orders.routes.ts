import { Router } from 'express';
import ordersController from '../controllers/orders.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate';
import { createOrderSchema } from '../utils/validationSchemas';

const router = Router();

router.use(authMiddleware);

router.post('/', validateRequest(createOrderSchema), ordersController.createOrder);
router.get('/', ordersController.getOrders);
router.get('/:id', ordersController.getOrder);
router.put('/:id/receive', ordersController.receiveOrder);
router.put('/:id/submit', ordersController.submitOrder);
router.put('/:id/complete', ordersController.completeOrder);
router.delete('/:id', ordersController.deleteOrder);

export default router;
