export class AppError extends Error {
    constructor(message, statusCode = 500, code = "INTERNAL_ERROR", details = null) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = true;
    }
}

export function notFoundHandler(req, res, next) {
    next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404, "NOT_FOUND"));
}

export function errorHandler(err, req, res, next) {
    const statusCode = err.isOperational ? err.statusCode : 500;
    const code = err.isOperational ? err.code : "INTERNAL_ERROR";

    if (!err.isOperational) {
        console.error("Unhandled error:", err);
    }

    res.status(statusCode).json({
    success: false,
    error: {
      code,
      message: err.isOperational ? err.message : "Internal server error",
      ...(err.details ? { details: err.details } : {}),
    },
  });
}
