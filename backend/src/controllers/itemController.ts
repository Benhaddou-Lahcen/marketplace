import { Response } from 'express';
import { AuthRequest, SearchQuery } from '../types';
import prisma from '../config/database';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';
import { paginate } from '../utils/pagination';
import { uploadMultipleImages, deleteImage } from '../services/uploadService';

export const getItems = asyncHandler(async (req: AuthRequest, res: Response) => {
  const {
    page = '1',
    limit = '12',
    q,
    category,
    minPrice,
    maxPrice,
    sortBy = 'createdAt',
    order = 'desc',
  } = req.query as SearchQuery;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const where: any = {
    isActive: true, // Ne montrer que les biens actifs
  };

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (category) {
    where.category = { slug: category };
  }

  if (minPrice || maxPrice) {
    where.pricePerDay = {};
    if (minPrice) where.pricePerDay.gte = parseFloat(minPrice);
    if (maxPrice) where.pricePerDay.lte = parseFloat(maxPrice);
  }

  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { [sortBy]: order },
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
        unavailabilities: {
          where: {
            endDate: { gte: new Date() }, // Seulement les indisponibilités futures
          },
        },
      },
    }),
    prisma.item.count({ where }),
  ]);

  res.json({
    success: true,
    ...paginate(items, total, pageNum, limitNum),
  });
});

export const getItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const item = await prisma.item.findUnique({
    where: { id },
    include: {
      category: true,
      owner: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          avatar: true,
          createdAt: true,
        },
      },
      reviews: {
        include: {
          author: {
            select: {
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      unavailabilities: {
        where: {
          endDate: { gte: new Date() },
        },
      },
      reservations: {
        where: {
          status: { in: ['CONFIRMED', 'PENDING'] },
          endDate: { gte: new Date() },
        },
        select: {
          startDate: true,
          endDate: true,
          status: true,
        },
      },
    },
  });

  if (!item) {
    throw new NotFoundError('Item not found');
  }

  res.json({
    success: true,
    data: item,
  });
});

export const createItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { title, description, pricePerDay, depositAmount, categoryId } = req.body;

  if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
    throw new BadRequestError('At least one image is required');
  }

  const imageUrls = await uploadMultipleImages(req.files as Express.Multer.File[]);

  const item = await prisma.item.create({
    data: {
      title,
      description,
      pricePerDay: parseFloat(pricePerDay),
      depositAmount: parseFloat(depositAmount),
      images: imageUrls,
      ownerId: req.user!.id,
      categoryId,
    },
    include: {
      category: true,
    },
  });

  res.status(201).json({
    success: true,
    data: item,
  });
});

export const updateItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { title, description, pricePerDay, depositAmount, categoryId } = req.body;

  const item = await prisma.item.findUnique({ where: { id } });

  if (!item) {
    throw new NotFoundError('Item not found');
  }

  if (item.ownerId !== req.user!.id) {
    throw new ForbiddenError('Not authorized to update this item');
  }

  const updatedItem = await prisma.item.update({
    where: { id },
    data: {
      title,
      description,
      pricePerDay: pricePerDay ? parseFloat(pricePerDay) : undefined,
      depositAmount: depositAmount ? parseFloat(depositAmount) : undefined,
      categoryId,
    },
    include: {
      category: true,
    },
  });

  res.json({
    success: true,
    data: updatedItem,
  });
});

export const deleteItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const item = await prisma.item.findUnique({
    where: { id },
    include: {
      reservations: {
        where: {
          status: { in: ['CONFIRMED', 'PENDING'] },
          endDate: { gte: new Date() }, // Réservations actives ou futures
        },
      },
    },
  });

  if (!item) {
    throw new NotFoundError('Item not found');
  }

  if (item.ownerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    throw new ForbiddenError('Not authorized to delete this item');
  }

  // Vérifier s'il y a des réservations actives
  if (item.reservations.length > 0) {
    throw new BadRequestError(
      'Cannot delete item with active reservations. You can hide it instead.',
      {
        canHide: true,
        activeReservationsCount: item.reservations.length,
      }
    );
  }

  // Supprimer les images
  for (const imageUrl of item.images) {
    await deleteImage(imageUrl).catch(console.error);
  }

  await prisma.item.delete({ where: { id } });

  res.json({
    success: true,
    message: 'Item deleted successfully',
  });
});

export const toggleItemStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const item = await prisma.item.findUnique({ where: { id } });

  if (!item) {
    throw new NotFoundError('Item not found');
  }

  if (item.ownerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    throw new ForbiddenError('Not authorized to modify this item');
  }

  const updatedItem = await prisma.item.update({
    where: { id },
    data: { isActive: !item.isActive },
    include: { category: true },
  });

  res.json({
    success: true,
    data: updatedItem,
    message: updatedItem.isActive ? 'Item activated' : 'Item hidden',
  });
});

export const getMyItems = asyncHandler(async (req: AuthRequest, res: Response) => {
  const items = await prisma.item.findMany({
    where: { ownerId: req.user!.id },
    include: {
      category: true,
      _count: {
        select: {
          reservations: {
            where: {
              status: { in: ['CONFIRMED', 'PENDING'] },
              endDate: { gte: new Date() },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: items,
  });
});

export const getItemReservations = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const item = await prisma.item.findUnique({
    where: { id },
    select: { ownerId: true },
  });

  if (!item) {
    throw new NotFoundError('Item not found');
  }

  if (item.ownerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    throw new ForbiddenError('Not authorized to view reservations for this item');
  }

  const reservations = await prisma.reservation.findMany({
    where: { itemId: id },
    include: {
      renter: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          avatar: true,
        },
      },
      item: {
        select: {
          id: true,
          title: true,
          images: true,
        },
      },
      payment: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: reservations,
  });
});
export const updateItemImages = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const item = await prisma.item.findUnique({ where: { id } });

  if (!item) {
    throw new NotFoundError('Item not found');
  }

  if (item.ownerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    throw new ForbiddenError('Not authorized to update this item');
  }

  if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
    throw new BadRequestError('At least one image is required');
  }

  // Upload nouvelles images
  const newImageUrls = await uploadMultipleImages(req.files as Express.Multer.File[]);

  // Supprimer anciennes images
  for (const imageUrl of item.images) {
    await deleteImage(imageUrl).catch(console.error);
  }

  // Mettre à jour l'item
  const updatedItem = await prisma.item.update({
    where: { id },
    data: { images: newImageUrls },
    include: { category: true },
  });

  res.json({
    success: true,
    data: updatedItem,
    message: 'Images updated successfully',
  });
});
