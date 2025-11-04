"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCategories = void 0;
const database_1 = __importDefault(require("../config/database"));
const asyncHandler_1 = require("../utils/asyncHandler");
exports.getCategories = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const categories = await database_1.default.category.findMany({
        include: {
            _count: {
                select: { items: true },
            },
        },
        orderBy: { name: 'asc' },
    });
    res.json({
        success: true,
        data: categories,
    });
});
//# sourceMappingURL=categoryController.js.map