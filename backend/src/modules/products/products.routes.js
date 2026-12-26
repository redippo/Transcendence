import { Router } from "express";
import { getProducts } from "./products.controller.js";
import { getOneProduct } from "./products.controller.js";
import { createProduct } from "./products.controller.js";
import { deleteProduct } from "./products.controller.js";
import { updateProduct } from "./products.controller.js";
import { requireAuth } from "../../middlewares/auth.js";


const router = Router();

router.get("/",requireAuth, getProducts);
router.get("/:id", requireAuth, getOneProduct);
router.post("/",requireAuth, createProduct);
router.delete("/:id", requireAuth,deleteProduct);
router.put("/:id",requireAuth, updateProduct);

export default router;
