export class AppError extends Error {
  private readonly statusCode: number = 500;
  private readonly details?: unknown;
  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class BadRequestException extends AppError {
  constructor(message: string = "Bad request", details?: unknown) {
    super(message, 400, details);
  }
}

export class ForbiddenException extends AppError {
  constructor(message: string = "Forbidden") {
    super(message, 403);
  }
}

export class ConflictException extends AppError {
  constructor(message: string = "Conflict") {
    super(message, 409);
  }
}

export class TooManyRequestsException extends AppError {
  constructor(message: string = "Too many requests") {
    super(message, 429);
  }
}

export class NotFoundException extends AppError {
  constructor(message: string = "not found") {
    super(message, 404);
  }
}

export class UnAuthorizedException extends AppError {
  constructor(message: string = "UnAuthorized") {
    super(message, 401);
  }
}
