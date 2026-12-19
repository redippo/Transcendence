import { Router } from "express";
import { getProducts } from "./products.controller.js";
import { getOneProduct } from "./products.controller.js";

const router = Router();

router.get("/", getProducts);
router.get("/:id", getOneProduct);
export default router;

