import express from 'express';
import {
  register,
  login,
  quickDemoLogin,
  getMe,
  getAllUsers,
} from '../controllers/authController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/demo/:role', quickDemoLogin);
router.get('/me', protect, getMe);
router.get('/users', protect, authorize('ADMIN'), getAllUsers);

export default router;
