import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import companyRoutes from "./modules/companies/companies.routes.js";

const app = express();

app.use(helmet());

const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(
    cors({
        origin: allowedOrigin,
        credentials: true,
        methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json({limit: "1mb"}));

const authLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: {
            code: "RATE_LIMITED",
            message: "Too many authentication attempts. Please try again in 10 minutes.",
        },
    },
});

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        succes: true,
        data: {
            status: "ok",
            service: "leefts_backend",
        },
    });
});

app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/companies", companyRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;