import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../config/database';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';

export const getStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const [totalUsers, totalItems, totalReservations, totalRevenue] = await Promise.all([
    prisma.user.count(),
    prisma.item.count(),
    prisma.reservation.count(),
    prisma.reservation.aggregate({
      _sum: { totalPrice: true },
      where: { status: 'COMPLETED' },
    }),
  ]);

  const stats = {
    totalUsers,
    totalItems,
    totalReservations,
    totalRevenue: totalRevenue._sum.totalPrice || 0,
  };

  res.json({
    success: true,
    data: stats,
  });
});

export const getUsers = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      createdAt: true,
      _count: {
        select: {
          ownedItems: true,
          reservations: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: users,
  });
});

export const updateUserStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['ACTIVE', 'SUSPENDED', 'BANNED'].includes(status)) {
    throw new BadRequestError('Invalid status');
  }

  const user = await prisma.user.update({
    where: { id },
    data: { status },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      status: true,
    },
  });

  res.json({
    success: true,
    data: user,
  });
});

export const getDisputes = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const disputes = await prisma.dispute.findMany({
    include: {
      reservation: {
        include: {
          item: true,
          renter: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
      reporter: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: disputes,
  });
});

export const resolveDispute = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { resolution, adminNotes } = req.body;

  const dispute = await prisma.dispute.findUnique({ where: { id } });

  if (!dispute) {
    throw new NotFoundError('Dispute not found');
  }

  const updatedDispute = await prisma.dispute.update({
    where: { id },
    data: {
      status: 'RESOLVED',
      resolution,
      adminNotes,
      resolvedAt: new Date(),
    },
    include: {
      reservation: true,
      reporter: true,
    },
  });

  res.json({
    success: true,
    data: updatedDispute,
  });
});

export const getRecentActivity = asyncHandler(async (_req: AuthRequest, res: Response) => {
  // Récupérer les 10 dernières activités
  const [recentReservations, recentUsers, recentDisputes] = await Promise.all([
    prisma.reservation.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        item: { select: { title: true } },
        renter: { select: { firstName: true, lastName: true } },
      },
    }),
    prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { firstName: true, lastName: true, email: true, createdAt: true },
    }),
    prisma.dispute.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { firstName: true, lastName: true } },
      },
    }),
  ]);

  const activities = [
    ...recentReservations.map(r => ({
      type: 'reservation',
      message: `${r.renter.firstName} a réservé "${r.item.title}"`,
      date: r.createdAt,
    })),
    ...recentUsers.map(u => ({
      type: 'user',
      message: `Nouvel utilisateur: ${u.firstName} ${u.lastName}`,
      date: u.createdAt,
    })),
    ...recentDisputes.map(d => ({
      type: 'dispute',
      message: `Nouveau litige de ${d.reporter.firstName} ${d.reporter.lastName}`,
      date: d.createdAt,
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 10);

  res.json({
    success: true,
    data: activities,
  });
});

export const getAllReservations = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, page = '1', limit = '20' } = req.query;

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const where: any = {};
  if (status) {
    where.status = status;
  }

  const [reservations, total] = await Promise.all([
    prisma.reservation.findMany({
      where,
      skip,
      take: limitNum,
      include: {
        item: {
          include: {
            category: true,
            owner: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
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
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.reservation.count({ where }),
  ]);

  res.json({
    success: true,
    data: reservations,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const getAllItems = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page = '1', limit = '20' } = req.query;

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    prisma.item.findMany({
      skip,
      take: limitNum,
      include: {
        category: true,
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        _count: {
          select: {
            reservations: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.item.count(),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});
