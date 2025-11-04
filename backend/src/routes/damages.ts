import express from 'express';
import { body } from 'express-validator';
import { reportDamage } from '../controllers/damageController';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validation';
import { upload } from '../middlewares/upload';

const router = express.Router();

router.post(
  '/',
  authenticate,
  upload.array('images', 5),
  [
    body('reservationId').isUUID().withMessage('Valid reservation ID is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('deductionAmount').isFloat({ min: 0 }).withMessage('Deduction amount must be positive'),
    validate,
  ],
  reportDamage
);

export default router;
