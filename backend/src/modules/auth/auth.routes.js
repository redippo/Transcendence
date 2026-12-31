import { Router } from "express";
import { register, login, me, logout, changePassword } from "./auth.controller.js";
import { requireAuth } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { registerSchema, loginSchema, changePasswordSchema } from "./auth.validation.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/me", requireAuth, me);
router.post("/logout", requireAuth, logout);

router.patch(
    "/password",
    requireAuth,
    validate(changePasswordSchema),
    changePassword
);


export default router;
