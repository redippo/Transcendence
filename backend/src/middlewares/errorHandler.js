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
    // Prisma unique constraint violation
    if (err?.code === "P2002") {
        return res.status(409).json({
            success: false,
            error: {
                code: "CONFLICT",
                message: "A record with this unique value already exists.",
            },
        });
    }

    // Prisma record not found
    if (err?.code === "P2025") {
        return res.status(404).json({
            success: false,
            error: {
                code: "NOT_FOUND",
                message: "The requested record was not found.",
            },
        });
    }

    // Malformed JSON in request body
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            error: {
                code: "INVALID_JSON",
                message: "Malformed JSON in request body.",
            },
        });
    }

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
