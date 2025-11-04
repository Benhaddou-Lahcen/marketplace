"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllItems = exports.getAllReservations = exports.getRecentActivity = exports.resolveDispute = exports.getDisputes = exports.updateUserStatus = exports.getUsers = exports.getStats = void 0;
const database_1 = __importDefault(require("../config/database"));
const errors_1 = require("../utils/errors");
const asyncHandler_1 = require("../utils/asyncHandler");
exports.getStats = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const [totalUsers, totalItems, totalReservations, totalRevenue] = await Promise.all([
        database_1.default.user.count(),
        database_1.default.item.count(),
        database_1.default.reservation.count(),
        database_1.default.reservation.aggregate({
            _sum: { totalPrice: true },
            where: { status: 'COMPLETED' },
        }),
    ]);
    const stats = {
        totalUsers,
        totalItems,
        totalReservations,
        totalRevenue: totalRevenue._sum.totalPrice || 0,
    };
    res.json({
        success: true,
        data: stats,
    });
});
exports.getUsers = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const users = await database_1.default.user.findMany({
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            status: true,
            createdAt: true,
            _count: {
                select: {
                    ownedItems: true,
                    reservations: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    res.json({
        success: true,
        data: users,
    });
});
exports.updateUserStatus = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    if (!['ACTIVE', 'SUSPENDED', 'BANNED'].includes(status)) {
        throw new errors_1.BadRequestError('Invalid status');
    }
    const user = await database_1.default.user.update({
        where: { id },
        data: { status },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            status: true,
        },
    });
    res.json({
        success: true,
        data: user,
    });
});
exports.getDisputes = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const disputes = await database_1.default.dispute.findMany({
        include: {
            reservation: {
                include: {
                    item: true,
                    renter: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                },
            },
            reporter: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    res.json({
        success: true,
        data: disputes,
    });
});
exports.resolveDispute = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { resolution, adminNotes } = req.body;
    const dispute = await database_1.default.dispute.findUnique({ where: { id } });
    if (!dispute) {
        throw new errors_1.NotFoundError('Dispute not found');
    }
    const updatedDispute = await database_1.default.dispute.update({
        where: { id },
        data: {
            status: 'RESOLVED',
            resolution,
            adminNotes,
            resolvedAt: new Date(),
        },
        include: {
            reservation: true,
            reporter: true,
        },
    });
    res.json({
        success: true,
        data: updatedDispute,
    });
});
exports.getRecentActivity = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    // Récupérer les 10 dernières activités
    const [recentReservations, recentUsers, recentDisputes] = await Promise.all([
        database_1.default.reservation.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                item: { select: { title: true } },
                renter: { select: { firstName: true, lastName: true } },
            },
        }),
        database_1.default.user.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { firstName: true, lastName: true, email: true, createdAt: true },
        }),
        database_1.default.dispute.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                reporter: { select: { firstName: true, lastName: true } },
            },
        }),
    ]);
    const activities = [
        ...recentReservations.map(r => ({
            type: 'reservation',
            message: `${r.renter.firstName} a réservé "${r.item.title}"`,
            date: r.createdAt,
        })),
        ...recentUsers.map(u => ({
            type: 'user',
            message: `Nouvel utilisateur: ${u.firstName} ${u.lastName}`,
            date: u.createdAt,
        })),
        ...recentDisputes.map(d => ({
            type: 'dispute',
            message: `Nouveau litige de ${d.reporter.firstName} ${d.reporter.lastName}`,
            date: d.createdAt,
        })),
    ]
        .sort((a, b) => b.date.getTime() - a.date.getTime())
        .slice(0, 10);
    res.json({
        success: true,
        data: activities,
    });
});
exports.getAllReservations = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { status, page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const where = {};
    if (status) {
        where.status = status;
    }
    const [reservations, total] = await Promise.all([
        database_1.default.reservation.findMany({
            where,
            skip,
            take: limitNum,
            include: {
                item: {
                    include: {
                        category: true,
                        owner: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true,
                            },
                        },
                    },
                },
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
                payment: true,
            },
            orderBy: { createdAt: 'desc' },
        }),
        database_1.default.reservation.count({ where }),
    ]);
    res.json({
        success: true,
        data: reservations,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum),
        },
    });
});
exports.getAllItems = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;
    const [items, total] = await Promise.all([
        database_1.default.item.findMany({
            skip,
            take: limitNum,
            include: {
                category: true,
                owner: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
                _count: {
                    select: {
                        reservations: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        }),
        database_1.default.item.count(),
    ]);
    res.json({
        success: true,
        data: items,
        pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum),
        },
    });
});
//# sourceMappingURL=adminController.js.map