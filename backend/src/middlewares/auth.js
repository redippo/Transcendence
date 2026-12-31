import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { AppError } from "./errorHandler.js";

export async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError(
                "Authentication required. Provide a Bearer token.",
                401,
                "UNAUTHORIZED"
            );
        }

        const token = authHeader.slice(7).trim();
        if (!token) {
            throw new AppError("Authentication token is missing.", 401, "UNAUTHORIZED");
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new AppError("JWT secret is not configured.", 500, "CONFIG_ERROR");
        }

        let payload;
        try {
            payload = jwt.verify(token, secret);
        } catch (err) {
            if (err.name === "TokenExpiredError")
                throw new AppError("Token has expired. Please log in again.", 401, "TOKEN_EXPIRED");
            throw new AppError("Invalid authentication token.", 401, "INVALID_TOKEN");
        }

        if (typeof payload !== "object" ||
            !payload ||
            typeof payload.exp !== "number" ||
            typeof payload.companyId !== "string" ||
            !payload.companyId.trim() ||
            typeof payload.jti !== "string" ||
            !payload.jti.trim()
        ) {
            throw new AppError("Malformed token payload.", 401, "INVALID_TOKEN");
        }

        const revoked = await prisma.revokedToken.findUnique({
            where: { jti: payload.jti },
            select: { id: true },
        });

        if (revoked) {
            throw new AppError("Token has been revoked. Please log in again.", 401, "TOKEN_REVOKED");
        }

        const company = await prisma.company.findUnique({
            where: { id: payload.companyId },
            select: {
                id: true,
                name: true,
                email: true,
                slug: true,
            },
        });

        if (!company) {
            throw new AppError("Company account no longer exists.", 401, "UNAUTHORIZED");
        }

        req.companyId = company.id;
        req.company = company;
        req.tokenPayload = payload;

        next();

    } catch (err) {
        next(err);
    }
}

export function assertOwnership(resourceCompanyId, currentCompanyId, resourceName = "resource") {
    if (!resourceCompanyId || !currentCompanyId || resourceCompanyId !== currentCompanyId) {
        throw new AppError(
            `You do not have permission to modify this ${resourceName}.`,
            403,
            "FORBIDDEN"
        );
    }
}