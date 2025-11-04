import express from 'express';
import { body } from 'express-validator';
import {
  createReservation,
  getMyReservations,
  getReservationsForMyItems,
  cancelReservation,
} from '../controllers/reservationController';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validation';

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  [
    body('itemId').isUUID().withMessage('Valid item ID is required'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    validate,
  ],
  createReservation
);

router.get('/my', getMyReservations);
router.get('/my-items', getReservationsForMyItems);

router.post(
  '/:id/cancel',
  [
    body('reason').optional().isString().withMessage('Reason must be a string'),
    validate,
  ],
  cancelReservation
);

export default router;
