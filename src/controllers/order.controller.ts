import { Request, Response } from "express";
import mongoose from "mongoose";
import { Order } from "../models/Order.model";
import { Product } from "../models/Product.model";
import { Shop } from "../models/Shop.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { sendResponse } from "../utils/ApiResponse";
import { calculateDeliveryCharge, isValidDeliverySlot } from "../utils/deliverySlot.util";
import { DELIVERY_SLOT_CONFIG, OrderItemInput, OrderStatus } from "../types";

function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `QS-${stamp}-${rand}`;
}

// GET /api/delivery-slots - lets the frontend render slot options + pricing
// without hardcoding numbers on the client.
export const getDeliverySlots = asyncHandler(async (_req: Request, res: Response) => {
  sendResponse(res, 200, "Delivery slots fetched", { slots: DELIVERY_SLOT_CONFIG });
});

// POST /api/orders
// Body: { items: [{ productId, quantity }], deliverySlot, paymentMethod, deliveryAddress? }
// This is the core flow: validates stock live, snapshots prices, decrements
// stock atomically, and stamps the order with the chosen urgency slot.
export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const { items, deliverySlot, paymentMethod, deliveryAddress } = req.body as {
    items: OrderItemInput[];
    deliverySlot: string;
    paymentMethod: "COD" | "UPI" | "CARD";
    deliveryAddress?: { line1: string; city: string; state: string; pincode: string };
  };

  if (!items?.length) throw ApiError.badRequest("Cart is empty");
  if (!isValidDeliverySlot(deliverySlot)) throw ApiError.badRequest("Invalid delivery slot");
  if (!paymentMethod) throw ApiError.badRequest("Payment method is required");

  const shop = await Shop.findById(req.user!.shopId);
  if (!shop) throw ApiError.notFound("Shop not found");

  const address = deliveryAddress ?? shop.address;

  const session = await mongoose.startSession();
  try {
    let savedOrder;
    await session.withTransaction(async () => {
      const orderItems = [];
      let itemsSubtotal = 0;

      for (const { productId, quantity } of items) {
        if (quantity < 1) throw ApiError.badRequest("Quantity must be at least 1");

        const product = await Product.findById(productId).session(session);
        if (!product || !product.isActive) {
          throw ApiError.notFound(`Product ${productId} is no longer available`);
        }
        if (product.stock < quantity) {
          throw ApiError.conflict(
            `Only ${product.stock} ${product.unit}(s) of "${product.name}" left in stock`
          );
        }

        product.stock -= quantity;
        await product.save({ session });

        orderItems.push({
          product: product._id,
          name: product.name,
          unit: product.unit,
          price: product.price,
          quantity,
        });
        itemsSubtotal += product.price * quantity;
      }

      const deliveryCharge = calculateDeliveryCharge(deliverySlot);
      const totalAmount = itemsSubtotal + deliveryCharge;

      const [order] = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(),
            shop: shop._id,
            placedBy: req.user!.userId,
            items: orderItems,
            itemsSubtotal,
            deliverySlot,
            deliveryCharge,
            totalAmount,
            deliveryAddress: address,
            paymentMethod,
            status: "pending",
            statusHistory: [{ status: "pending", at: new Date() }],
          },
        ],
        { session }
      );
      savedOrder = order;
    });

    sendResponse(res, 201, "Order placed successfully", { order: savedOrder });
  } finally {
    session.endSession();
  }
});

// GET /api/orders - order history for the logged-in shop
export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const orders = await Order.find({ shop: req.user!.shopId }).sort({ createdAt: -1 });
  sendResponse(res, 200, "Orders fetched", { orders });
});

// GET /api/orders/:id - single order detail, used for the tracking page
export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, shop: req.user!.shopId });
  if (!order) throw ApiError.notFound("Order not found");
  sendResponse(res, 200, "Order fetched", { order });
});

// PATCH /api/orders/:id/status - moves an order through pending -> ... -> delivered.
// In production this would be called by the supplier/delivery dashboard, kept
// here so the API surface for order tracking is complete end-to-end.
export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.body as { status: OrderStatus };
  const validStatuses: OrderStatus[] = [
    "pending",
    "confirmed",
    "packed",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ];
  if (!validStatuses.includes(status)) throw ApiError.badRequest("Invalid status");

  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound("Order not found");

  order.status = status;
  order.statusHistory.push({ status, at: new Date() });
  await order.save();

  sendResponse(res, 200, "Order status updated", { order });
});
