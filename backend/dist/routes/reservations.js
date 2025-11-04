"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const reservationController_1 = require("../controllers/reservationController");
const auth_1 = require("../middlewares/auth");
const validation_1 = require("../middlewares/validation");
const router = express_1.default.Router();
router.use(auth_1.authenticate);
router.post('/', [
    (0, express_validator_1.body)('itemId').isUUID().withMessage('Valid item ID is required'),
    (0, express_validator_1.body)('startDate').isISO8601().withMessage('Valid start date is required'),
    (0, express_validator_1.body)('endDate').isISO8601().withMessage('Valid end date is required'),
    validation_1.validate,
], reservationController_1.createReservation);
router.get('/my', reservationController_1.getMyReservations);
router.get('/my-items', reservationController_1.getReservationsForMyItems);
router.post('/:id/cancel', [
    (0, express_validator_1.body)('reason').optional().isString().withMessage('Reason must be a string'),
    validation_1.validate,
], reservationController_1.cancelReservation);
exports.default = router;
//# sourceMappingURL=reservations.js.map