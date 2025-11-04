import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../config/database';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';
import { uploadMultipleImages } from '../services/uploadService';

export const reportDamage = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { reservationId, description, deductionAmount } = req.body;

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: {
      item: true,
      renter: true,
    },
  });

  if (!reservation) {
    throw new NotFoundError('Reservation not found');
  }

  // Seul le propriétaire peut signaler un dommage
  if (reservation.item.ownerId !== req.user!.id) {
    throw new ForbiddenError('Only the owner can report damages');
  }

  // Vérifier que la réservation est terminée
  if (reservation.endDate > new Date()) {
    throw new BadRequestError('Cannot report damage before reservation ends');
  }

  // Vérifier que la déduction ne dépasse pas la caution
  if (parseFloat(deductionAmount) > reservation.depositAmount) {
    throw new BadRequestError('Deduction amount cannot exceed deposit amount');
  }

  // Upload des images de preuves
  let imageUrls: string[] = [];
  if (req.files && Array.isArray(req.files) && req.files.length > 0) {
    imageUrls = await uploadMultipleImages(req.files as Express.Multer.File[], 'damages');
  }

  const damage = await prisma.damage.create({
    data: {
      reservationId,
      description,
      deductionAmount: parseFloat(deductionAmount),
      images: imageUrls,
    },
  });

  // Envoyer une notification au locataire
  await prisma.notification.create({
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
