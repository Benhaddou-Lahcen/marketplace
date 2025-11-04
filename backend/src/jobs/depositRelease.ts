import cron from 'node-cron';
import prisma from '../config/database';
import { releaseDeposit } from '../services/stripeService';
import { sendEmail } from '../services/emailService';
import logger from '../config/logger';
import { addDays } from 'date-fns';

// Libération automatique des cautions 48h après la fin de location
export const startDepositReleaseJob = () => {
  // Tous les jours à 10h00
  cron.schedule('0 10 * * *', async () => {
    logger.info('🔄 Running deposit release job...');

    try {
      const releaseDate = addDays(new Date(), -2); // Il y a 2 jours
      releaseDate.setHours(0, 0, 0, 0);

      const nextDay = new Date(releaseDate);
      nextDay.setDate(nextDay.getDate() + 1);

      // Trouver les réservations terminées il y a 2 jours sans dommages
      const reservations = await prisma.reservation.findMany({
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

      logger.info(`Found ${reservations.length} deposits to release`);

      for (const reservation of reservations) {
        try {
          // Si pas de dommages, libérer toute la caution
          if (reservation.damages.length === 0) {
            await releaseDeposit(reservation.stripePaymentIntentId!);

            await prisma.reservation.update({
              where: { id: reservation.id },
              data: {
                depositReleasedAt: new Date(),
                status: 'COMPLETED',
              },
            });

            // Envoyer email de confirmation
            await sendEmail({
              to: reservation.renter.email,
              subject: 'Caution libérée',
              template: 'depositReleased',
              context: {
                firstName: reservation.renter.firstName,
                depositAmount: reservation.depositAmount,
                itemTitle: reservation.item.title,
              },
            });

            logger.info(`✅ Deposit released for reservation ${reservation.id}`);
          } else {
            // Si dommages, calculer le montant à libérer
            const totalDeduction = reservation.damages.reduce(
              (sum, d) => sum + d.deductionAmount,
              0
            );
            const releaseAmount = reservation.depositAmount - totalDeduction;

            if (releaseAmount > 0) {
              // Logique partielle de remboursement (à implémenter avec Stripe)
              logger.info(
                `Partial deposit release needed: ${releaseAmount}€ for reservation ${reservation.id}`
              );
            }

            await prisma.reservation.update({
              where: { id: reservation.id },
              data: {
                depositReleasedAt: new Date(),
                status: 'COMPLETED',
              },
            });
          }
        } catch (error) {
          logger.error(`❌ Failed to release deposit for reservation ${reservation.id}:`, error);
        }
      }

      logger.info('✅ Deposit release job completed');
    } catch (error) {
      logger.error('❌ Deposit release job failed:', error);
    }
  });

  logger.info('✅ Deposit release job scheduled (daily at 10:00 AM)');
};
