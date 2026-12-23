import express from "express";
import cors from "cors";
import helmet from "helmet";
import productsRouter from "./modules/products/products.routes.js" //rroundi
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";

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
app.use(notFoundHandler);
app.use(errorHandler);

export default app;