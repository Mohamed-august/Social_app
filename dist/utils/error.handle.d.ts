export declare class AppError extends Error {
    private readonly statusCode;
    private readonly details?;
    constructor(msg: string, statusCode: number, details?: unknown);
}
export declare class BadRequestException extends AppError {
    constructor(msg?: string, details?: unknown);
}
export declare class ForbiddenException extends AppError {
    constructor(msg?: string);
}
export declare class ConflictException extends AppError {
    constructor(msg?: string);
}
export declare class TooManyRequestsException extends AppError {
    constructor(msg?: string);
}
export declare class NotFoundException extends AppError {
    constructor(msg?: string);
}
export declare class UnAuthorizedException extends AppError {
    constructor(msg?: string);
}
//# sourceMappingURL=error.handle.d.ts.map