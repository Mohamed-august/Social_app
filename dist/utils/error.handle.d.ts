export declare class AppError extends Error {
    private readonly statusCode;
    private readonly details?;
    constructor(message: string, statusCode: number, details?: unknown);
}
export declare class BadRequestException extends AppError {
    constructor(message?: string, details?: unknown);
}
export declare class ForbiddenException extends AppError {
    constructor(message?: string);
}
export declare class ConflictException extends AppError {
    constructor(message?: string);
}
export declare class TooManyRequestsException extends AppError {
    constructor(message?: string);
}
export declare class NotFoundException extends AppError {
    constructor(message?: string);
}
export declare class UnAuthorizedException extends AppError {
    constructor(message?: string);
}
//# sourceMappingURL=error.handle.d.ts.map