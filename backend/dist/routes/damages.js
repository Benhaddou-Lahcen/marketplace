"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const damageController_1 = require("../controllers/damageController");
const auth_1 = require("../middlewares/auth");
const validation_1 = require("../middlewares/validation");
const upload_1 = require("../middlewares/upload");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, upload_1.upload.array('images', 5), [
    (0, express_validator_1.body)('reservationId').isUUID().withMessage('Valid reservation ID is required'),
    (0, express_validator_1.body)('description').notEmpty().withMessage('Description is required'),
    (0, express_validator_1.body)('deductionAmount').isFloat({ min: 0 }).withMessage('Deduction amount must be positive'),
    validation_1.validate,
], damageController_1.reportDamage);
exports.default = router;
//# sourceMappingURL=damages.js.map