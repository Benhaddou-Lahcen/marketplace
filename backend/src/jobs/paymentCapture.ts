import cron from 'node-cron';
import prisma from '../config/database';
import { capturePaymentIntent } from '../services/stripeService';
import logger from '../config/logger';

// Capture automatique des paiements le jour J (début de location)
export const startPaymentCaptureJob = () => {
  // Tous les jours à 8h00
  cron.schedule('0 8 * * *', async () => {
    logger.info('🔄 Running payment capture job...');

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Trouver les réservations qui commencent aujourd'hui
      const reservations = await prisma.reservation.findMany({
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

      logger.info(`Found ${reservations.length} payments to capture`);

      for (const reservation of reservations) {
        try {
          await capturePaymentIntent(reservation.stripePaymentIntentId!);

          await prisma.reservation.update({
            where: { id: reservation.id },
            data: { capturedAt: new Date() },
          });

          await prisma.payment.upsert({
            where: { reservationId: reservation.id },
            create: {
              reservationId: reservation.id,
              amount: reservation.totalPrice,
              depositAmount: reservation.depositAmount,
              platformFee: reservation.platformFee,
              status: 'CAPTURED',
              stripePaymentIntentId: reservation.stripePaymentIntentId!,
              paidAt: new Date(),
            },
            update: {
              status: 'CAPTURED',
              paidAt: new Date(),
            },
          });

          logger.info(`✅ Payment captured for reservation ${reservation.id}`);
        } catch (error) {
          logger.error(`❌ Failed to capture payment for reservation ${reservation.id}:`, error);
        }
      }

      logger.info('✅ Payment capture job completed');
    } catch (error) {
      logger.error('❌ Payment capture job failed:', error);
    }
  });

  logger.info('✅ Payment capture job scheduled (daily at 8:00 AM)');
};
