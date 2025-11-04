export interface PaginationResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}
export declare const paginate: <T>(data: T[], total: number, page: number, limit: number) => PaginationResult<T>;
//# sourceMappingURL=pagination.d.ts.map