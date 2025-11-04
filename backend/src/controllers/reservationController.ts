import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../config/database';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';
import { calculateDaysBetween, isDateRangeAvailable } from '../utils/dateUtils';
import { createPaymentIntent } from '../services/stripeService';
import { sendReservationConfirmedEmail, sendNewReservationEmail } from '../services/emailService';
import { notificationService } from '../services/notificationService';
import { format } from 'date-fns';

export const createReservation = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { itemId, startDate, endDate } = req.body;

  console.log('\n🎫 CRÉATION DE RÉSERVATION');
  console.log(`Item ID: ${itemId}, User: ${req.user!.email}`);

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start < new Date()) {
    throw new BadRequestError('Start date must be in the future');
  }

  if (end <= start) {
    throw new BadRequestError('End date must be after start date');
  }

  const item = await prisma.item.findUnique({
    where: { id: itemId },
    include: {
      owner: true,
      category: true,
      unavailabilities: true,
    },
  });

  if (!item || !item.isActive) {
    throw new NotFoundError('Item not found or inactive');
  }

  if (item.ownerId === req.user!.id) {
    throw new BadRequestError('Cannot reserve your own item');
  }

  const unavailabilities = item.unavailabilities.map((u) => ({
    startDate: u.startDate,
    endDate: u.endDate,
  }));

  if (!isDateRangeAvailable(start, end, unavailabilities)) {
    throw new BadRequestError('Item not available for selected dates');
  }

  const days = calculateDaysBetween(start, end);
  const rentalPrice = item.pricePerDay * days;
  const platformFee = rentalPrice * (parseFloat(process.env.STRIPE_PLATFORM_FEE_PERCENT || '10') / 100);
  const totalPrice = rentalPrice + platformFee;

  if (!req.user!.stripeCustomerId) {
    throw new BadRequestError('Stripe customer not configured');
  }

  const paymentIntentId = await createPaymentIntent(
    totalPrice + item.depositAmount,
    req.user!.stripeCustomerId,
    {
      type: 'reservation',
      itemId: item.id,
      renterId: req.user!.id,
    }
  );

  const reservation = await prisma.reservation.create({
    data: {
      startDate: start,
      endDate: end,
      renterId: req.user!.id,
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

  await prisma.unavailability.create({
    data: {
      startDate: start,
      endDate: end,
      itemId: item.id,
    },
  });

  // IMPORTANT: Créer les notifications
  console.log('🔔 Création des notifications...');
  try {
    await notificationService.createForReservation(reservation);
    console.log('✅ Notifications créées avec succès');
  } catch (notifError) {
    console.error('❌ ERREUR création notifications:', notifError);
    // Ne pas bloquer la réservation si les notifications échouent
  }

  // Envoyer emails
  sendReservationConfirmedEmail(req.user!.email, {
    firstName: req.user!.firstName,
    itemTitle: item.title,
    startDate: format(start, 'dd/MM/yyyy'),
    endDate: format(end, 'dd/MM/yyyy'),
    totalPrice,
  }).catch(console.error);

  sendNewReservationEmail(item.owner.email, {
    firstName: item.owner.firstName,
    itemTitle: item.title,
    startDate: format(start, 'dd/MM/yyyy'),
    endDate: format(end, 'dd/MM/yyyy'),
    renterName: `${req.user!.firstName} ${req.user!.lastName}`,
  }).catch(console.error);

  res.status(201).json({
    success: true,
    data: reservation,
  });
});

export const getMyReservations = asyncHandler(async (req: AuthRequest, res: Response) => {
  const reservations = await prisma.reservation.findMany({
    where: { renterId: req.user!.id },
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

export const getReservationsForMyItems = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const reservations = await prisma.reservation.findMany({
      where: {
        item: {
          ownerId: req.user!.id,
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
  }
);

export const cancelReservation = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;

  const reservation = await prisma.reservation.findUnique({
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
    throw new NotFoundError('Reservation not found');
  }

  if (reservation.renterId !== req.user!.id) {
    throw new ForbiddenError('Not authorized to cancel this reservation');
  }

  if (reservation.status === 'CANCELLED' || reservation.status === 'COMPLETED') {
    throw new BadRequestError('Cannot cancel this reservation');
  }

  if (reservation.stripePaymentIntentId) {
    const { cancelPaymentIntent } = require('../services/stripeService');
    await cancelPaymentIntent(reservation.stripePaymentIntentId);
  }

  await prisma.reservation.update({
    where: { id },
    data: {
      status: 'CANCELLED',
      cancelledAt: new Date(),
      cancellationReason: reason,
    },
  });

  await prisma.unavailability.deleteMany({
    where: {
      itemId: reservation.itemId,
      startDate: reservation.startDate,
      endDate: reservation.endDate,
    },
  });

  // Notifier le propriétaire
  try {
    await notificationService.createForCancellation(reservation, reservation.item.ownerId);
  } catch (error) {
    console.error('Erreur notification annulation:', error);
  }

  res.json({
    success: true,
    message: 'Reservation cancelled successfully',
  });
});
