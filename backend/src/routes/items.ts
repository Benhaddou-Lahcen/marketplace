import express from 'express';
import { body } from 'express-validator';
import {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getMyItems,
  getItemReservations,
  toggleItemStatus,
  updateItemImages,
} from '../controllers/itemController';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validation';
import { upload } from '../middlewares/upload';

const router = express.Router();

// Routes publiques
router.get('/', getItems);
router.get('/:id', getItem);

// Routes protégées
router.get('/my/items', authenticate, getMyItems);
router.get('/:id/reservations', authenticate, getItemReservations);
router.patch('/:id/toggle-status', authenticate, toggleItemStatus);
router.put('/:id/images', authenticate, upload.array('images', 5), updateItemImages);

router.post(
  '/',
  authenticate,
  upload.array('images', 5),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('pricePerDay').isFloat({ min: 1 }).withMessage('Price per day must be at least 1'),
    body('depositAmount').isFloat({ min: 0 }).withMessage('Deposit amount must be positive'),
    body('categoryId').isUUID().withMessage('Valid category ID is required'),
    validate,
  ],
  createItem
);

router.put(
  '/:id',
  authenticate,
  [
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().notEmpty().withMessage('Description cannot be empty'),
    body('pricePerDay').optional().isFloat({ min: 1 }).withMessage('Price must be at least 1'),
    body('depositAmount').optional().isFloat({ min: 0 }).withMessage('Deposit must be positive'),
    validate,
  ],
  updateItem
);

router.delete('/:id', authenticate, deleteItem);

export default router;
