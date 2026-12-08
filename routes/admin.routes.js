import express from 'express';

import { protect, allowedTo } from '../middlewares/auth.middleware.js'; 

import { 
  getDashboardStats, 
  getAllUsers, 
  getUserById,
  updateUser,
  deleteUser,
  getAllOrders, 
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  getAllCarts,
  getAllWishlists
} from '../controllers/admin.controller.js';

const router = express.Router();

// ✅ توحيد الحماية بناءً على طلب المراجعة
router.use(protect, allowedTo('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/orders', getAllOrders);
router.get('/orders/:id', getOrderById);
router.patch('/orders/:id/status', updateOrderStatus);
router.delete('/orders/:id', deleteOrder);

// المسارات الجديدة
router.get('/carts', getAllCarts);
router.get('/wishlists', getAllWishlists);

export default router;