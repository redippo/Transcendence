import { rateLimit } from "express-rate-limit";

function createRateLimiter({ windowMs, limit, message }) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
            success: false,
            error: {
                code: "RATE_LIMITED",
                message,
            },
        },
    });
}

export const authLimiter = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    limit: 20,
    message: "Too many authentication attempts. Please try again in 10 minutes.",
});

export const apiLimiter = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    limit: 150,
    message: "Too many requests. Please try again in 10 minutes.",
});
