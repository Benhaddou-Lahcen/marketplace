import { Request } from 'express';
import { User } from '@prisma/client';
export interface AuthRequest extends Request {
    user?: User;
}
export interface PaginationQuery {
    page?: string;
    limit?: string;
}
export interface SearchQuery extends PaginationQuery {
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    sortBy?: 'price' | 'createdAt';
    order?: 'asc' | 'desc';
}
export interface CreateItemDto {
    title: string;
    description: string;
    pricePerDay: number;
    depositAmount: number;
    categoryId: string;
}
export interface CreateReservationDto {
    itemId: string;
    startDate: string;
    endDate: string;
}
export interface CreateReviewDto {
    rating: number;
    comment?: string;
    targetUserId?: string;
    itemId?: string;
}
//# sourceMappingURL=index.d.ts.map