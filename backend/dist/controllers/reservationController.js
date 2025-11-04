"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancelReservation = exports.getReservationsForMyItems = exports.getMyReservations = exports.createReservation = void 0;
const database_1 = __importDefault(require("../config/database"));
const errors_1 = require("../utils/errors");
const asyncHandler_1 = require("../utils/asyncHandler");
const dateUtils_1 = require("../utils/dateUtils");
const stripeService_1 = require("../services/stripeService");
const emailService_1 = require("../services/emailService");
const notificationService_1 = require("../services/notificationService");
const date_fns_1 = require("date-fns");
exports.createReservation = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { itemId, startDate, endDate } = req.body;
    console.log('\n🎫 CRÉATION DE RÉSERVATION');
    console.log(`Item ID: ${itemId}, User: ${req.user.email}`);
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start < new Date()) {
        throw new errors_1.BadRequestError('Start date must be in the future');
    }
    if (end <= start) {
        throw new errors_1.BadRequestError('End date must be after start date');
    }
    const item = await database_1.default.item.findUnique({
        where: { id: itemId },
        include: {
            owner: true,
            category: true,
            unavailabilities: true,
        },
    });
    if (!item || !item.isActive) {
        throw new errors_1.NotFoundError('Item not found or inactive');
    }
    if (item.ownerId === req.user.id) {
        throw new errors_1.BadRequestError('Cannot reserve your own item');
    }
    const unavailabilities = item.unavailabilities.map((u) => ({
        startDate: u.startDate,
        endDate: u.endDate,
    }));
    if (!(0, dateUtils_1.isDateRangeAvailable)(start, end, unavailabilities)) {
        throw new errors_1.BadRequestError('Item not available for selected dates');
    }
    const days = (0, dateUtils_1.calculateDaysBetween)(start, end);
    const rentalPrice = item.pricePerDay * days;
    const platformFee = rentalPrice * (parseFloat(process.env.STRIPE_PLATFORM_FEE_PERCENT || '10') / 100);
    const totalPrice = rentalPrice + platformFee;
    if (!req.user.stripeCustomerId) {
        throw new errors_1.BadRequestError('Stripe customer not configured');
    }
    const paymentIntentId = await (0, stripeService_1.createPaymentIntent)(totalPrice + item.depositAmount, req.user.stripeCustomerId, {
        type: 'reservation',
        itemId: item.id,
        renterId: req.user.id,
    });
    const reservation = await database_1.default.reservation.create({
        data: {
            startDate: start,
            endDate: end,
            renterId: req.user.id,
            itemId: item.id,
            totalPrice: rentalPrice,
            depositAmount: item.depositAmount,
            platformFee,
            status: 'CONFIRMED',
            stripePaymentIntentId: paymentIntentId,
        },
        include: {
            item: {
                include: {
                    category: true,
                    owner: true,
                },
            },
            renter: true,
        },
    });
    console.log(`✅ Réservation créée: ${reservation.id}`);
    await database_1.default.unavailability.create({
        data: {
            startDate: start,
            endDate: end,
            itemId: item.id,
        },
    });
    // IMPORTANT: Créer les notifications
    console.log('🔔 Création des notifications...');
    try {
        await notificationService_1.notificationService.createForReservation(reservation);
        console.log('✅ Notifications créées avec succès');
    }
    catch (notifError) {
        console.error('❌ ERREUR création notifications:', notifError);
        // Ne pas bloquer la réservation si les notifications échouent
    }
    // Envoyer emails
    (0, emailService_1.sendReservationConfirmedEmail)(req.user.email, {
        firstName: req.user.firstName,
        itemTitle: item.title,
        startDate: (0, date_fns_1.format)(start, 'dd/MM/yyyy'),
        endDate: (0, date_fns_1.format)(end, 'dd/MM/yyyy'),
        totalPrice,
    }).catch(console.error);
    (0, emailService_1.sendNewReservationEmail)(item.owner.email, {
        firstName: item.owner.firstName,
        itemTitle: item.title,
        startDate: (0, date_fns_1.format)(start, 'dd/MM/yyyy'),
        endDate: (0, date_fns_1.format)(end, 'dd/MM/yyyy'),
        renterName: `${req.user.firstName} ${req.user.lastName}`,
    }).catch(console.error);
    res.status(201).json({
        success: true,
        data: reservation,
    });
});
exports.getMyReservations = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const reservations = await database_1.default.reservation.findMany({
        where: { renterId: req.user.id },
        include: {
            item: {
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
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    res.json({
        success: true,
        data: reservations,
    });
});
exports.getReservationsForMyItems = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const reservations = await database_1.default.reservation.findMany({
        where: {
            item: {
                ownerId: req.user.id,
            },
        },
        include: {
            item: {
                include: {
                    category: true,
                },
            },
            renter: {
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
    res.json({
        success: true,
        data: reservations,
    });
});
exports.cancelReservation = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;
    const reservation = await database_1.default.reservation.findUnique({
        where: { id },
        include: {
            item: {
                include: {
                    category: true,
                    owner: true,
                },
            },
        },
    });
    if (!reservation) {
        throw new errors_1.NotFoundError('Reservation not found');
    }
    if (reservation.renterId !== req.user.id) {
        throw new errors_1.ForbiddenError('Not authorized to cancel this reservation');
    }
    if (reservation.status === 'CANCELLED' || reservation.status === 'COMPLETED') {
        throw new errors_1.BadRequestError('Cannot cancel this reservation');
    }
    if (reservation.stripePaymentIntentId) {
        const { cancelPaymentIntent } = require('../services/stripeService');
        await cancelPaymentIntent(reservation.stripePaymentIntentId);
    }
    await database_1.default.reservation.update({
        where: { id },
        data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
            cancellationReason: reason,
        },
    });
    await database_1.default.unavailability.deleteMany({
        where: {
            itemId: reservation.itemId,
            startDate: reservation.startDate,
            endDate: reservation.endDate,
        },
    });
    // Notifier le propriétaire
    try {
        await notificationService_1.notificationService.createForCancellation(reservation, reservation.item.ownerId);
    }
    catch (error) {
        console.error('Erreur notification annulation:', error);
    }
    res.json({
        success: true,
        message: 'Reservation cancelled successfully',
    });
});
//# sourceMappingURL=reservationController.js.map