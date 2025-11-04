"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getItemReviews = exports.createReview = void 0;
const database_1 = __importDefault(require("../config/database"));
const errors_1 = require("../utils/errors");
const asyncHandler_1 = require("../utils/asyncHandler");
exports.createReview = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { reservationId, rating, comment, targetUserId, itemId } = req.body;
    const reservation = await database_1.default.reservation.findUnique({
        where: { id: reservationId },
        include: { item: true },
    });
    if (!reservation) {
        throw new errors_1.NotFoundError('Reservation not found');
    }
    // Vérifier que l'utilisateur fait partie de la réservation
    const isRenter = reservation.renterId === req.user.id;
    const isOwner = reservation.item.ownerId === req.user.id;
    if (!isRenter && !isOwner) {
        throw new errors_1.ForbiddenError('Not authorized to review this reservation');
    }
    // Vérifier que la réservation est complétée
    if (reservation.status !== 'COMPLETED') {
        throw new errors_1.BadRequestError('Can only review completed reservations');
    }
    // Vérifier qu'un avis n'existe pas déjà
    const existingReview = await database_1.default.review.findFirst({
        where: {
            reservationId,
            authorId: req.user.id,
        },
    });
    if (existingReview) {
        throw new errors_1.BadRequestError('Review already exists for this reservation');
    }
    const review = await database_1.default.review.create({
        data: {
            rating,
            comment,
            authorId: req.user.id,
            reservationId,
            targetUserId,
            itemId,
        },
        include: {
            author: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    avatar: true,
                },
            },
        },
    });
    res.status(201).json({
        success: true,
        data: review,
    });
});
exports.getItemReviews = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { itemId } = req.params;
    const reviews = await database_1.default.review.findMany({
        where: { itemId },
        include: {
            author: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    avatar: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    // Calculer la moyenne
    const avgRating = reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;
    res.json({
        success: true,
        data: {
            reviews,
            avgRating: Math.round(avgRating * 10) / 10,
            totalReviews: reviews.length,
        },
    });
});
//# sourceMappingURL=reviewController.js.map