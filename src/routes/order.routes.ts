import { Router } from "express";
import {
  getDeliverySlots,
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/order.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.get("/delivery-slots", getDeliverySlots);
router.post("/", requireAuth, createOrder);
router.get("/", requireAuth, getMyOrders);
router.get("/:id", requireAuth, getOrderById);
router.patch("/:id/status", requireAuth, requireRole("admin"), updateOrderStatus);

export default router;
