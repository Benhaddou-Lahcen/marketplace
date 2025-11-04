import { Request, Response } from 'express';
import prisma from '../config/database';
import { asyncHandler } from '../utils/asyncHandler';

export const getCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: { items: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  res.json({
    success: true,
    data: categories,
  });
});
