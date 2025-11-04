"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startPaymentCaptureJob = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const database_1 = __importDefault(require("../config/database"));
const stripeService_1 = require("../services/stripeService");
const logger_1 = __importDefault(require("../config/logger"));
// Capture automatique des paiements le jour J (début de location)
const startPaymentCaptureJob = () => {
    // Tous les jours à 8h00
    node_cron_1.default.schedule('0 8 * * *', async () => {
        logger_1.default.info('🔄 Running payment capture job...');
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            // Trouver les réservations qui commencent aujourd'hui
            const reservations = await database_1.default.reservation.findMany({
                where: {
                    startDate: {
                        gte: today,
                        lt: tomorrow,
                    },
                    status: 'CONFIRMED',
                    capturedAt: null,
                    stripePaymentIntentId: { not: null },
                },
            });
            logger_1.default.info(`Found ${reservations.length} payments to capture`);
            for (const reservation of reservations) {
                try {
                    await (0, stripeService_1.capturePaymentIntent)(reservation.stripePaymentIntentId);
                    await database_1.default.reservation.update({
                        where: { id: reservation.id },
                        data: { capturedAt: new Date() },
                    });
                    await database_1.default.payment.upsert({
                        where: { reservationId: reservation.id },
                        create: {
                            reservationId: reservation.id,
                            amount: reservation.totalPrice,
                            depositAmount: reservation.depositAmount,
                            platformFee: reservation.platformFee,
                            status: 'CAPTURED',
                            stripePaymentIntentId: reservation.stripePaymentIntentId,
                            paidAt: new Date(),
                        },
                        update: {
                            status: 'CAPTURED',
                            paidAt: new Date(),
                        },
                    });
                    logger_1.default.info(`✅ Payment captured for reservation ${reservation.id}`);
                }
                catch (error) {
                    logger_1.default.error(`❌ Failed to capture payment for reservation ${reservation.id}:`, error);
                }
            }
            logger_1.default.info('✅ Payment capture job completed');
        }
        catch (error) {
            logger_1.default.error('❌ Payment capture job failed:', error);
        }
    });
    logger_1.default.info('✅ Payment capture job scheduled (daily at 8:00 AM)');
};
exports.startPaymentCaptureJob = startPaymentCaptureJob;
//# sourceMappingURL=paymentCapture.js.map