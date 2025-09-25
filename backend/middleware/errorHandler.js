const logger = require("../utils/logger");

// Standard error response format
const createErrorResponse = (status, message, details = null, code = null) => {
  const error = {
    success: false,
    status,
    message,
    timestamp: new Date().toISOString(),
  };

  if (details) error.details = details;
  if (code) error.code = code;

  return error;
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Global error handler middleware
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error(`${req.method} ${req.originalUrl} - ${err.message}`, {
    error: err.stack,
    body: req.body,
    user: req.user_id || "anonymous",
  });

  // Sequelize validation error
  if (err.name === "SequelizeValidationError") {
    const message = "Validation Error";
    const details = err.errors.map((error) => ({
      field: error.path,
      message: error.message,
    }));
    return res
      .status(400)
      .json(createErrorResponse(400, message, details, "VALIDATION_ERROR"));
  }

  // Sequelize unique constraint error
  if (err.name === "SequelizeUniqueConstraintError") {
    const message = "Duplicate entry";
    const details = err.errors.map((error) => ({
      field: error.path,
      message: `${error.path} already exists`,
    }));
    return res
      .status(409)
      .json(createErrorResponse(409, message, details, "DUPLICATE_ENTRY"));
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    const message = "Invalid token";
    return res
      .status(401)
      .json(createErrorResponse(401, message, null, "INVALID_TOKEN"));
  }

  if (err.name === "TokenExpiredError") {
    const message = "Token expired";
    return res
      .status(401)
      .json(createErrorResponse(401, message, null, "TOKEN_EXPIRED"));
  }

  // Cast error (invalid ObjectId for MongoDB, invalid UUID for PostgreSQL)
  if (
    err.name === "CastError" ||
    (err.original && err.original.code === "22P02")
  ) {
    const message = "Invalid ID format";
    return res
      .status(400)
      .json(createErrorResponse(400, message, null, "INVALID_ID"));
  }

  // Default to 500 server error
  const status = error.statusCode || 500;
  const message = status === 500 ? "Internal Server Error" : error.message;

  res
    .status(status)
    .json(createErrorResponse(status, message, null, "SERVER_ERROR"));
};

// 404 handler
const notFound = (req, res, next) => {
  const message = `Route ${req.originalUrl} not found`;
  res.status(404).json(createErrorResponse(404, message, null, "NOT_FOUND"));
};

// Custom error classes
class AppError extends Error {
  constructor(message, statusCode = 500, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, 400, "VALIDATION_ERROR");
    this.details = details;
  }
}

class AuthenticationError extends AppError {
  constructor(message = "Authentication failed") {
    super(message, 401, "AUTHENTICATION_ERROR");
  }
}

class AuthorizationError extends AppError {
  constructor(message = "Access denied") {
    super(message, 403, "AUTHORIZATION_ERROR");
  }
}

class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, 404, "NOT_FOUND");
  }
}

module.exports = {
  errorHandler,
  notFound,
  asyncHandler,
  createErrorResponse,
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
};
