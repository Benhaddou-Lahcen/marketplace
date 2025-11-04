"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateItemImages = exports.getItemReservations = exports.getMyItems = exports.toggleItemStatus = exports.deleteItem = exports.updateItem = exports.createItem = exports.getItem = exports.getItems = void 0;
const database_1 = __importDefault(require("../config/database"));
const errors_1 = require("../utils/errors");
const asyncHandler_1 = require("../utils/asyncHandler");
const pagination_1 = require("../utils/pagination");
const uploadService_1 = require("../services/uploadService");
exports.getItems = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { page = '1', limit = '12', q, category, minPrice, maxPrice, sortBy = 'createdAt', order = 'desc', } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const where = {
        isActive: true, // Ne montrer que les biens actifs
    };
    if (q) {
        where.OR = [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
        ];
    }
    if (category) {
        where.category = { slug: category };
    }
    if (minPrice || maxPrice) {
        where.pricePerDay = {};
        if (minPrice)
            where.pricePerDay.gte = parseFloat(minPrice);
        if (maxPrice)
            where.pricePerDay.lte = parseFloat(maxPrice);
    }
    const [items, total] = await Promise.all([
        database_1.default.item.findMany({
            where,
            skip,
            take: limitNum,
            orderBy: { [sortBy]: order },
            include: {
                category: true,
                owner: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        avatar: true,
                    },
                },
                unavailabilities: {
                    where: {
                        endDate: { gte: new Date() }, // Seulement les indisponibilités futures
                    },
                },
            },
        }),
        database_1.default.item.count({ where }),
    ]);
    res.json({
        success: true,
        ...(0, pagination_1.paginate)(items, total, pageNum, limitNum),
    });
});
exports.getItem = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const item = await database_1.default.item.findUnique({
        where: { id },
        include: {
            category: true,
            owner: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    avatar: true,
                    createdAt: true,
                },
            },
            reviews: {
                include: {
                    author: {
                        select: {
                            firstName: true,
                            lastName: true,
                            avatar: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                take: 10,
            },
            unavailabilities: {
                where: {
                    endDate: { gte: new Date() },
                },
            },
            reservations: {
                where: {
                    status: { in: ['CONFIRMED', 'PENDING'] },
                    endDate: { gte: new Date() },
                },
                select: {
                    startDate: true,
                    endDate: true,
                    status: true,
                },
            },
        },
    });
    if (!item) {
        throw new errors_1.NotFoundError('Item not found');
    }
    res.json({
        success: true,
        data: item,
    });
});
exports.createItem = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { title, description, pricePerDay, depositAmount, categoryId } = req.body;
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        throw new errors_1.BadRequestError('At least one image is required');
    }
    const imageUrls = await (0, uploadService_1.uploadMultipleImages)(req.files);
    const item = await database_1.default.item.create({
        data: {
            title,
            description,
            pricePerDay: parseFloat(pricePerDay),
            depositAmount: parseFloat(depositAmount),
            images: imageUrls,
            ownerId: req.user.id,
            categoryId,
        },
        include: {
            category: true,
        },
    });
    res.status(201).json({
        success: true,
        data: item,
    });
});
exports.updateItem = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { title, description, pricePerDay, depositAmount, categoryId } = req.body;
    const item = await database_1.default.item.findUnique({ where: { id } });
    if (!item) {
        throw new errors_1.NotFoundError('Item not found');
    }
    if (item.ownerId !== req.user.id) {
        throw new errors_1.ForbiddenError('Not authorized to update this item');
    }
    const updatedItem = await database_1.default.item.update({
        where: { id },
        data: {
            title,
            description,
            pricePerDay: pricePerDay ? parseFloat(pricePerDay) : undefined,
            depositAmount: depositAmount ? parseFloat(depositAmount) : undefined,
            categoryId,
        },
        include: {
            category: true,
        },
    });
    res.json({
        success: true,
        data: updatedItem,
    });
});
exports.deleteItem = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const item = await database_1.default.item.findUnique({
        where: { id },
        include: {
            reservations: {
                where: {
                    status: { in: ['CONFIRMED', 'PENDING'] },
                    endDate: { gte: new Date() }, // Réservations actives ou futures
                },
            },
        },
    });
    if (!item) {
        throw new errors_1.NotFoundError('Item not found');
    }
    if (item.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
        throw new errors_1.ForbiddenError('Not authorized to delete this item');
    }
    // Vérifier s'il y a des réservations actives
    if (item.reservations.length > 0) {
        throw new errors_1.BadRequestError('Cannot delete item with active reservations. You can hide it instead.', {
            canHide: true,
            activeReservationsCount: item.reservations.length,
        });
    }
    // Supprimer les images
    for (const imageUrl of item.images) {
        await (0, uploadService_1.deleteImage)(imageUrl).catch(console.error);
    }
    await database_1.default.item.delete({ where: { id } });
    res.json({
        success: true,
        message: 'Item deleted successfully',
    });
});
exports.toggleItemStatus = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const item = await database_1.default.item.findUnique({ where: { id } });
    if (!item) {
        throw new errors_1.NotFoundError('Item not found');
    }
    if (item.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
        throw new errors_1.ForbiddenError('Not authorized to modify this item');
    }
    const updatedItem = await database_1.default.item.update({
        where: { id },
        data: { isActive: !item.isActive },
        include: { category: true },
    });
    res.json({
        success: true,
        data: updatedItem,
        message: updatedItem.isActive ? 'Item activated' : 'Item hidden',
    });
});
exports.getMyItems = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const items = await database_1.default.item.findMany({
        where: { ownerId: req.user.id },
        include: {
            category: true,
            _count: {
                select: {
                    reservations: {
                        where: {
                            status: { in: ['CONFIRMED', 'PENDING'] },
                            endDate: { gte: new Date() },
                        },
                    },
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    res.json({
        success: true,
        data: items,
    });
});
exports.getItemReservations = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const item = await database_1.default.item.findUnique({
        where: { id },
        select: { ownerId: true },
    });
    if (!item) {
        throw new errors_1.NotFoundError('Item not found');
    }
    if (item.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
        throw new errors_1.ForbiddenError('Not authorized to view reservations for this item');
    }
    const reservations = await database_1.default.reservation.findMany({
        where: { itemId: id },
        include: {
            renter: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    avatar: true,
                },
            },
            item: {
                select: {
                    id: true,
                    title: true,
                    images: true,
                },
            },
            payment: true,
        },
        orderBy: { createdAt: 'desc' },
    });
    res.json({
        success: true,
        data: reservations,
    });
});
exports.updateItemImages = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const item = await database_1.default.item.findUnique({ where: { id } });
    if (!item) {
        throw new errors_1.NotFoundError('Item not found');
    }
    if (item.ownerId !== req.user.id && req.user.role !== 'ADMIN') {
        throw new errors_1.ForbiddenError('Not authorized to update this item');
    }
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        throw new errors_1.BadRequestError('At least one image is required');
    }
    // Upload nouvelles images
    const newImageUrls = await (0, uploadService_1.uploadMultipleImages)(req.files);
    // Supprimer anciennes images
    for (const imageUrl of item.images) {
        await (0, uploadService_1.deleteImage)(imageUrl).catch(console.error);
    }
    // Mettre à jour l'item
    const updatedItem = await database_1.default.item.update({
        where: { id },
        data: { images: newImageUrls },
        include: { category: true },
    });
    res.json({
        success: true,
        data: updatedItem,
        message: 'Images updated successfully',
    });
});
//# sourceMappingURL=itemController.js.map