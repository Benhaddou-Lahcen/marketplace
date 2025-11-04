"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.markAllAsRead = exports.markAsRead = exports.getMyNotifications = void 0;
const database_1 = __importDefault(require("../config/database"));
const asyncHandler_1 = require("../utils/asyncHandler");
exports.getMyNotifications = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const notifications = await database_1.default.notification.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' },
        take: 50,
    });
    const unreadCount = await database_1.default.notification.count({
        where: {
            userId: req.user.id,
            isRead: false,
        },
    });
    res.json({
        success: true,
        data: {
            notifications,
            unreadCount,
        },
    });
});
exports.markAsRead = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    await database_1.default.notification.update({
        where: { id },
        data: { isRead: true },
    });
    res.json({
        success: true,
        message: 'Notification marked as read',
    });
});
exports.markAllAsRead = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    await database_1.default.notification.updateMany({
        where: {
            userId: req.user.id,
            isRead: false,
        },
        data: { isRead: true },
    });
    res.json({
        success: true,
        message: 'All notifications marked as read',
    });
});
//# sourceMappingURL=notificationController.js.map