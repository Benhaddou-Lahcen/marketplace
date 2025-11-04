import express from 'express';
import { body } from 'express-validator';
import { createReview, getItemReviews } from '../controllers/reviewController';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validation';

const router = express.Router();

router.get('/items/:itemId', getItemReviews);

router.post(
  '/',
  authenticate,
  [
    body('reservationId').isUUID().withMessage('Valid reservation ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().isString().withMessage('Comment must be a string'),
    body('targetUserId').optional().isUUID().withMessage('Valid target user ID required'),
    body('itemId').optional().isUUID().withMessage('Valid item ID required'),
    validate,
  ],
  createReview
);

export default router;
