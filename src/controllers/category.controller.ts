import { Request, Response } from "express";
import { Category } from "../models/Category.model";
import { asyncHandler } from "../utils/asyncHandler";
import { sendResponse } from "../utils/ApiResponse";

// GET /api/categories
export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Category.find().sort({ name: 1 });
  sendResponse(res, 200, "Categories fetched", { categories });
});

// POST /api/categories (admin only - used to grow the catalog taxonomy)
export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const { name, slug } = req.body;
  const category = await Category.create({ name, slug });
  sendResponse(res, 201, "Category created", { category });
});
