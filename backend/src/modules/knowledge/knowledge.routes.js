import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { getKnowledgedocs, getOneKnowledgeDocBySlug    } from "./knowledge.controller.js";

const router = Router();

router.get("/", requireAuth, getKnowledgedocs);
router.get("/:slug", requireAuth, getOneKnowledgeDocBySlug);

export default router;