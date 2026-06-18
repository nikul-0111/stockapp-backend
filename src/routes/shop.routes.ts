import { Router } from "express";
import { getMyShop, updateMyShop } from "../controllers/shop.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.get("/me", requireAuth, getMyShop);
router.patch("/me", requireAuth, updateMyShop);

export default router;
