import { Router } from "express";
import { listCategories, createCategory } from "../controllers/category.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.get("/", listCategories);
router.post("/", requireAuth, requireRole("admin"), createCategory);

export default router;
