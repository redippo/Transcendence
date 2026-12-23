import { Router } from "express";
import { getProducts } from "./products.controller.js";
import { getOneProduct } from "./products.controller.js";
import { createProduct } from "./products.controller.js";
import { deleteProduct } from "./products.controller.js";
import { updateProduct } from "./products.controller.js";


const router = Router();

router.get("/", getProducts);
router.get("/:id", getOneProduct);
router.post("/", createProduct);
router.delete("/:id", deleteProduct);
router.put("/:id", updateProduct);

export default router;
