"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = void 0;
const database_1 = __importDefault(require("../config/database"));
const logger_1 = __importDefault(require("../config/logger"));
exports.notificationService = {
    create: async (data) => {
        try {
            const notification = await database_1.default.notification.create({
                data: {
                    userId: data.userId,
                    type: data.type,
                    title: data.title,
                    message: data.message,
                    data: data.data || {},
                },
            });
            logger_1.default.info(`✅ Notification created for user ${data.userId}: ${data.title}`);
            console.log(`✅ NOTIFICATION CRÉÉE: ${data.title} pour userId: ${data.userId}`);
            return notification;
        }
        catch (error) {
            logger_1.default.error('❌ Failed to create notification:', error);
            console.error('❌ ERREUR CRÉATION NOTIFICATION:', error);
            throw error;
        }
    },
    createForReservation: async (reservation) => {
        console.log('\n🔔 Création des notifications pour réservation:', reservation.id);
        try {
            // Notification pour le locataire
            const notif1 = await exports.notificationService.create({
                userId: reservation.renterId,
                type: 'reservation',
                title: 'Réservation confirmée',
                message: `Votre réservation pour "${reservation.item.title}" a été confirmée.`,
                data: { reservationId: reservation.id },
            });
            console.log('✅ Notification locataire créée:', notif1.id);
            // Notification pour le propriétaire
            const notif2 = await exports.notificationService.create({
                userId: reservation.item.ownerId,
                type: 'reservation',
                title: 'Nouvelle réservation',
                message: `${reservation.renter.firstName} a réservé "${reservation.item.title}".`,
                data: { reservationId: reservation.id },
            });
            console.log('✅ Notification propriétaire créée:', notif2.id);
            return { notif1, notif2 };
        }
        catch (error) {
            console.error('❌ Erreur lors de la création des notifications:', error);
            throw error;
        }
    },
    createForCancellation: async (reservation, userId) => {
        return await exports.notificationService.create({
            userId,
            type: 'reservation',
            title: 'Réservation annulée',
            message: `La réservation pour "${reservation.item.title}" a été annulée.`,
            data: { reservationId: reservation.id },
        });
    },
    createForPayment: async (reservation) => {
        return await exports.notificationService.create({
            userId: reservation.renterId,
            type: 'payment',
            title: 'Paiement capturé',
            message: `Le paiement de ${reservation.totalPrice + reservation.platformFee}€ a été effectué.`,
            data: { reservationId: reservation.id },
        });
    },
    createForDepositRelease: async (reservation) => {
        return await exports.notificationService.create({
            userId: reservation.renterId,
            type: 'payment',
            title: 'Caution libérée',
            message: `Votre caution de ${reservation.depositAmount}€ a été libérée.`,
            data: { reservationId: reservation.id },
        });
    },
};
//# sourceMappingURL=notificationService.js.map