import { Request, Response } from "express";
import { Shop } from "../models/Shop.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { sendResponse } from "../utils/ApiResponse";

// GET /api/shops/me - the logged-in owner's own shop profile
export const getMyShop = asyncHandler(async (req: Request, res: Response) => {
  const shop = await Shop.findById(req.user!.shopId);
  if (!shop) throw ApiError.notFound("Shop not found");
  sendResponse(res, 200, "Shop fetched", { shop });
});

// PATCH /api/shops/me - update shop profile (address, phone, etc.)
export const updateMyShop = asyncHandler(async (req: Request, res: Response) => {
  const allowedFields = ["name", "category", "phone", "address", "gstNumber"];
  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const shop = await Shop.findByIdAndUpdate(req.user!.shopId, updates, {
    new: true,
    runValidators: true,
  });
  if (!shop) throw ApiError.notFound("Shop not found");
  sendResponse(res, 200, "Shop updated", { shop });
});
