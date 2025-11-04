import express from 'express';
import { 
  getStats, 
  getUsers, 
  updateUserStatus, 
  getDisputes, 
  resolveDispute,
  getRecentActivity,
  getAllReservations,
  getAllItems,
} from '../controllers/adminController';
import { authenticate, authorize } from '../middlewares/auth';

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/disputes', getDisputes);
router.put('/disputes/:id/resolve', resolveDispute);
router.get('/activity', getRecentActivity);
router.get('/reservations', getAllReservations);
router.get('/items', getAllItems);

export default router;
