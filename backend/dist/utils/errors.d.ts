export declare class AppError extends Error {
    statusCode: number;
    message: string;
    isOperational: boolean;
    data?: any;
    constructor(statusCode: number, message: string, data?: any, isOperational?: boolean);
}
export declare class BadRequestError extends AppError {
    constructor(message: string, data?: any);
}
export declare class UnauthorizedError extends AppError {
    constructor(message?: string);
}
export declare class ForbiddenError extends AppError {
    constructor(message?: string);
}
export declare class NotFoundError extends AppError {
    constructor(message?: string);
}
export declare class ConflictError extends AppError {
    constructor(message: string);
}
//# sourceMappingURL=errors.d.ts.map