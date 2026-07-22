import { Router } from 'express';
import AuthController from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate';
import { loginUserSchema } from '../utils/validationSchemas';

const router = Router();

router.post('/login', validateRequest(loginUserSchema), AuthController.login);
router.post('/register', validateRequest(loginUserSchema), AuthController.register);
router.get('/me', authMiddleware, AuthController.me);
router.post('/logout', authMiddleware, AuthController.logout);

export default router;
