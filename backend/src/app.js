import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import companyRoutes from "./modules/companies/companies.routes.js";
import { authLimiter, apiLimiter } from "./middlewares/rateLimiters.js";

const app = express();

app.use(helmet());
app.use(express.json({limit: "1mb"}));

app.use(cookieParser());

const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(
    cors({
        origin: allowedOrigin,
        credentials: true,
        methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            status: "ok",
            service: "leefts_backend",
        },
    });
});

app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/companies", apiLimiter, companyRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;