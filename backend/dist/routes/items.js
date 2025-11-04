"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const itemController_1 = require("../controllers/itemController");
const auth_1 = require("../middlewares/auth");
const validation_1 = require("../middlewares/validation");
const upload_1 = require("../middlewares/upload");
const router = express_1.default.Router();
// Routes publiques
router.get('/', itemController_1.getItems);
router.get('/:id', itemController_1.getItem);
// Routes protégées
router.get('/my/items', auth_1.authenticate, itemController_1.getMyItems);
router.get('/:id/reservations', auth_1.authenticate, itemController_1.getItemReservations);
router.patch('/:id/toggle-status', auth_1.authenticate, itemController_1.toggleItemStatus);
router.put('/:id/images', auth_1.authenticate, upload_1.upload.array('images', 5), itemController_1.updateItemImages);
router.post('/', auth_1.authenticate, upload_1.upload.array('images', 5), [
    (0, express_validator_1.body)('title').notEmpty().withMessage('Title is required'),
    (0, express_validator_1.body)('description').notEmpty().withMessage('Description is required'),
    (0, express_validator_1.body)('pricePerDay').isFloat({ min: 1 }).withMessage('Price per day must be at least 1'),
    (0, express_validator_1.body)('depositAmount').isFloat({ min: 0 }).withMessage('Deposit amount must be positive'),
    (0, express_validator_1.body)('categoryId').isUUID().withMessage('Valid category ID is required'),
    validation_1.validate,
], itemController_1.createItem);
router.put('/:id', auth_1.authenticate, [
    (0, express_validator_1.body)('title').optional().notEmpty().withMessage('Title cannot be empty'),
    (0, express_validator_1.body)('description').optional().notEmpty().withMessage('Description cannot be empty'),
    (0, express_validator_1.body)('pricePerDay').optional().isFloat({ min: 1 }).withMessage('Price must be at least 1'),
    (0, express_validator_1.body)('depositAmount').optional().isFloat({ min: 0 }).withMessage('Deposit must be positive'),
    validation_1.validate,
], itemController_1.updateItem);
router.delete('/:id', auth_1.authenticate, itemController_1.deleteItem);
exports.default = router;
//# sourceMappingURL=items.js.map