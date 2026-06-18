import { Request, Response } from "express";
import { Product } from "../models/Product.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { sendResponse } from "../utils/ApiResponse";
import { PaginationQuery } from "../types";

// GET /api/products?search=&category=&page=&limit=
// This is the live catalog the shop owner browses - keeping stock accurate
// here is the single most important guarantee of the whole product.
export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  const { search, category, page = "1", limit = "20" } = req.query as PaginationQuery;

  const filter: Record<string, unknown> = { isActive: true };
  if (category) filter.category = category;
  if (search) filter.$text = { $search: search };

  const pageNum = Math.max(Number(page), 1);
  const limitNum = Math.min(Math.max(Number(limit), 1), 100);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .populate("supplier", "name rating")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  sendResponse(res, 200, "Products fetched", {
    products,
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  });
});

// GET /api/products/:id
export const getProductById = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findById(req.params.id)
    .populate("category", "name slug")
    .populate("supplier", "name rating");
  if (!product) throw ApiError.notFound("Product not found");
  sendResponse(res, 200, "Product fetched", { product });
});

// POST /api/products (admin/supplier side - kept here for completeness of the API surface)
export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.create(req.body);
  sendResponse(res, 201, "Product created", { product });
});

// PATCH /api/products/:id/stock - the endpoint a supplier dashboard would call
// after a delivery or stock count, keeping the client-side catalog truthful.
export const updateStock = asyncHandler(async (req: Request, res: Response) => {
  const { stock } = req.body;
  if (typeof stock !== "number" || stock < 0) {
    throw ApiError.badRequest("stock must be a non-negative number");
  }
  const product = await Product.findByIdAndUpdate(req.params.id, { stock }, { new: true });
  if (!product) throw ApiError.notFound("Product not found");
  sendResponse(res, 200, "Stock updated", { product });
});
