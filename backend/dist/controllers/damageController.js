"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportDamage = void 0;
const database_1 = __importDefault(require("../config/database"));
const errors_1 = require("../utils/errors");
const asyncHandler_1 = require("../utils/asyncHandler");
const uploadService_1 = require("../services/uploadService");
exports.reportDamage = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { reservationId, description, deductionAmount } = req.body;
    const reservation = await database_1.default.reservation.findUnique({
        where: { id: reservationId },
        include: {
            item: true,
            renter: true,
        },
    });
    if (!reservation) {
        throw new errors_1.NotFoundError('Reservation not found');
    }
    // Seul le propriétaire peut signaler un dommage
    if (reservation.item.ownerId !== req.user.id) {
        throw new errors_1.ForbiddenError('Only the owner can report damages');
    }
    // Vérifier que la réservation est terminée
    if (reservation.endDate > new Date()) {
        throw new errors_1.BadRequestError('Cannot report damage before reservation ends');
    }
    // Vérifier que la déduction ne dépasse pas la caution
    if (parseFloat(deductionAmount) > reservation.depositAmount) {
        throw new errors_1.BadRequestError('Deduction amount cannot exceed deposit amount');
    }
    // Upload des images de preuves
    let imageUrls = [];
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
        imageUrls = await (0, uploadService_1.uploadMultipleImages)(req.files, 'damages');
    }
    const damage = await database_1.default.damage.create({
        data: {
            reservationId,
            description,
            deductionAmount: parseFloat(deductionAmount),
            images: imageUrls,
        },
    });
    // Envoyer une notification au locataire
    await database_1.default.notification.create({
        data: {
            userId: reservation.renterId,
            type: 'damage',
            title: 'Dommage signalé',
            message: `Un dommage a été signalé sur votre réservation: ${reservation.item.title}`,
            data: {
                reservationId,
                damageId: damage.id,
            },
        },
    });
    res.status(201).json({
        success: true,
        data: damage,
    });
});
//# sourceMappingURL=damageController.js.map