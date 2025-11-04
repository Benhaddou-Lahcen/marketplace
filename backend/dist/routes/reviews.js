"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const reviewController_1 = require("../controllers/reviewController");
const auth_1 = require("../middlewares/auth");
const validation_1 = require("../middlewares/validation");
const router = express_1.default.Router();
router.get('/items/:itemId', reviewController_1.getItemReviews);
router.post('/', auth_1.authenticate, [
    (0, express_validator_1.body)('reservationId').isUUID().withMessage('Valid reservation ID is required'),
    (0, express_validator_1.body)('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    (0, express_validator_1.body)('comment').optional().isString().withMessage('Comment must be a string'),
    (0, express_validator_1.body)('targetUserId').optional().isUUID().withMessage('Valid target user ID required'),
    (0, express_validator_1.body)('itemId').optional().isUUID().withMessage('Valid item ID required'),
    validation_1.validate,
], reviewController_1.createReview);
exports.default = router;
//# sourceMappingURL=reviews.js.map