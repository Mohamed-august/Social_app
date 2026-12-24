"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnAuthorizedException = exports.NotFoundException = exports.TooManyRequestsException = exports.ConflictException = exports.ForbiddenException = exports.BadRequestException = exports.AppError = void 0;
class AppError extends Error {
    statusCode = 500;
    details;
    constructor(message, statusCode, details) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
    }
}
exports.AppError = AppError;
class BadRequestException extends AppError {
    constructor(message = "Bad request", details) {
        super(message, 400, details);
    }
}
exports.BadRequestException = BadRequestException;
class ForbiddenException extends AppError {
    constructor(message = "Forbidden") {
        super(message, 403);
    }
}
exports.ForbiddenException = ForbiddenException;
class ConflictException extends AppError {
    constructor(message = "Conflict") {
        super(message, 409);
    }
}
exports.ConflictException = ConflictException;
class TooManyRequestsException extends AppError {
    constructor(message = "Too many requests") {
        super(message, 429);
    }
}
exports.TooManyRequestsException = TooManyRequestsException;
class NotFoundException extends AppError {
    constructor(message = "not found") {
        super(message, 404);
    }
}
exports.NotFoundException = NotFoundException;
class UnAuthorizedException extends AppError {
    constructor(message = "UnAuthorized") {
        super(message, 401);
    }
}
exports.UnAuthorizedException = UnAuthorizedException;
//# sourceMappingURL=error.handle.js.map