import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../config/database';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';

export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { reservationId, rating, comment, targetUserId, itemId } = req.body;

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: { item: true },
  });

  if (!reservation) {
    throw new NotFoundError('Reservation not found');
  }

  // Vérifier que l'utilisateur fait partie de la réservation
  const isRenter = reservation.renterId === req.user!.id;
  const isOwner = reservation.item.ownerId === req.user!.id;

  if (!isRenter && !isOwner) {
    throw new ForbiddenError('Not authorized to review this reservation');
  }

  // Vérifier que la réservation est complétée
  if (reservation.status !== 'COMPLETED') {
    throw new BadRequestError('Can only review completed reservations');
  }

  // Vérifier qu'un avis n'existe pas déjà
  const existingReview = await prisma.review.findFirst({
    where: {
      reservationId,
      authorId: req.user!.id,
    },
  });

  if (existingReview) {
    throw new BadRequestError('Review already exists for this reservation');
  }

  const review = await prisma.review.create({
    data: {
      rating,
      comment,
      authorId: req.user!.id,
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

export const getItemReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { itemId } = req.params;

  const reviews = await prisma.review.findMany({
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
