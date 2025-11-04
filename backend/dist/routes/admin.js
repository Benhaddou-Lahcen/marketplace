"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const adminController_1 = require("../controllers/adminController");
const auth_1 = require("../middlewares/auth");
const router = express_1.default.Router();
router.use(auth_1.authenticate, (0, auth_1.authorize)('ADMIN'));
router.get('/stats', adminController_1.getStats);
router.get('/users', adminController_1.getUsers);
router.put('/users/:id/status', adminController_1.updateUserStatus);
router.get('/disputes', adminController_1.getDisputes);
router.put('/disputes/:id/resolve', adminController_1.resolveDispute);
router.get('/activity', adminController_1.getRecentActivity);
router.get('/reservations', adminController_1.getAllReservations);
router.get('/items', adminController_1.getAllItems);
exports.default = router;
//# sourceMappingURL=admin.js.map