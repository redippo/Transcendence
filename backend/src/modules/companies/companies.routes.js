import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { updateCompanySchema } from "./companies.validation.js";
import {
    getAllCompanies,
    getOneCompany,
    updateMe,
    deleteMe,
} from "./companies.controller.js";

const router = Router();

router.get("/", getAllCompanies);
router.patch("/me", requireAuth, validate(updateCompanySchema), updateMe);
router.delete("/me", requireAuth, deleteMe);
router.get("/:slug", getOneCompany);

export default router;