"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startDepositReleaseJob = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const database_1 = __importDefault(require("../config/database"));
const stripeService_1 = require("../services/stripeService");
const emailService_1 = require("../services/emailService");
const logger_1 = __importDefault(require("../config/logger"));
const date_fns_1 = require("date-fns");
// Libération automatique des cautions 48h après la fin de location
const startDepositReleaseJob = () => {
    // Tous les jours à 10h00
    node_cron_1.default.schedule('0 10 * * *', async () => {
        logger_1.default.info('🔄 Running deposit release job...');
        try {
            const releaseDate = (0, date_fns_1.addDays)(new Date(), -2); // Il y a 2 jours
            releaseDate.setHours(0, 0, 0, 0);
            const nextDay = new Date(releaseDate);
            nextDay.setDate(nextDay.getDate() + 1);
            // Trouver les réservations terminées il y a 2 jours sans dommages
            const reservations = await database_1.default.reservation.findMany({
                where: {
                    endDate: {
                        gte: releaseDate,
                        lt: nextDay,
                    },
                    status: 'CONFIRMED',
                    depositReleasedAt: null,
                    stripePaymentIntentId: { not: null },
                },
                include: {
                    damages: true,
                    renter: true,
                    item: true,
                },
            });
            logger_1.default.info(`Found ${reservations.length} deposits to release`);
            for (const reservation of reservations) {
                try {
                    // Si pas de dommages, libérer toute la caution
                    if (reservation.damages.length === 0) {
                        await (0, stripeService_1.releaseDeposit)(reservation.stripePaymentIntentId);
                        await database_1.default.reservation.update({
                            where: { id: reservation.id },
                            data: {
                                depositReleasedAt: new Date(),
                                status: 'COMPLETED',
                            },
                        });
                        // Envoyer email de confirmation
                        await (0, emailService_1.sendEmail)({
                            to: reservation.renter.email,
                            subject: 'Caution libérée',
                            template: 'depositReleased',
                            context: {
                                firstName: reservation.renter.firstName,
                                depositAmount: reservation.depositAmount,
                                itemTitle: reservation.item.title,
                            },
                        });
                        logger_1.default.info(`✅ Deposit released for reservation ${reservation.id}`);
                    }
                    else {
                        // Si dommages, calculer le montant à libérer
                        const totalDeduction = reservation.damages.reduce((sum, d) => sum + d.deductionAmount, 0);
                        const releaseAmount = reservation.depositAmount - totalDeduction;
                        if (releaseAmount > 0) {
                            // Logique partielle de remboursement (à implémenter avec Stripe)
                            logger_1.default.info(`Partial deposit release needed: ${releaseAmount}€ for reservation ${reservation.id}`);
                        }
                        await database_1.default.reservation.update({
                            where: { id: reservation.id },
                            data: {
                                depositReleasedAt: new Date(),
                                status: 'COMPLETED',
                            },
                        });
                    }
                }
                catch (error) {
                    logger_1.default.error(`❌ Failed to release deposit for reservation ${reservation.id}:`, error);
                }
            }
            logger_1.default.info('✅ Deposit release job completed');
        }
        catch (error) {
            logger_1.default.error('❌ Deposit release job failed:', error);
        }
    });
    logger_1.default.info('✅ Deposit release job scheduled (daily at 10:00 AM)');
};
exports.startDepositReleaseJob = startDepositReleaseJob;
//# sourceMappingURL=depositRelease.js.map