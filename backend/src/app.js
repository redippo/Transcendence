import express from "express";
import cors from "cors";
import helmet from "helmet";
import productsRouter from "./modules/products/products.routes.js" //rroundi
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import companyRoutes from "./modules/companies/companies.routes.js";
import categoriesRouter from "./modules/categories/categories.routes.js";
import knowledgeRouter from "./modules/knowledge/knowledge.routes.js"

const app = express();

app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_ORIGIN || true,
        credentials: true,
    })
);
app.use(express.json({limit: "1mb"}));

app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        succes: true,
        data: {
            status: "ok",
            service: "leefts_backend",
        },
    });
})

app.use("/api/v1/Products" , productsRouter);   //rroundi
app.use("/api/v1/categories", categoriesRouter);
app.use("/api/v1/knowledge", knowledgeRouter);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/companies", companyRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;