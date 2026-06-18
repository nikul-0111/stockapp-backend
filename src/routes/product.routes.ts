import { Router } from "express";
import {
  listProducts,
  getProductById,
  createProduct,
  updateStock,
} from "../controllers/product.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.get("/", listProducts);
router.get("/:id", getProductById);
router.post("/", requireAuth, requireRole("admin"), createProduct);
router.patch("/:id/stock", requireAuth, requireRole("admin"), updateStock);

export default router;
