import { Request, Response } from "express";
import { User } from "../models/User.model";
import { Shop } from "../models/Shop.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { sendResponse } from "../utils/ApiResponse";
import { signToken, attachAuthCookie } from "../utils/generateToken";

// POST /api/auth/register
// Registers the shop owner AND creates their shop in one step, since on this
// platform a "user" without a shop has nothing to do.
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone, password, shopName, shopCategory, address } = req.body;

  if (!name || !email || !phone || !password || !shopName || !shopCategory || !address) {
    throw ApiError.badRequest("All fields are required");
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw ApiError.conflict("An account with this email already exists");
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: "owner",
  });

  const shop = await Shop.create({
    name: shopName,
    category: shopCategory,
    ownerId: user._id,
    phone,
    address,
  });

  user.shopId = shop._id;
  await user.save();

  const token = signToken({ userId: String(user._id), shopId: String(shop._id), role: user.role });
  attachAuthCookie(res, token);

  sendResponse(res, 201, "Account created successfully", {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    shop: { id: shop._id, name: shop.name },
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw ApiError.badRequest("Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const token = signToken({
    userId: String(user._id),
    shopId: String(user.shopId),
    role: user.role,
  });
  attachAuthCookie(res, token);

  sendResponse(res, 200, "Logged in successfully", {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (req: Request, res: Response) => {
  res.clearCookie("qs_token");
  sendResponse(res, 200, "Logged out successfully");
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.userId).populate("shopId");
  if (!user) throw ApiError.notFound("User not found");
  sendResponse(res, 200, "Current user fetched", { user });
});
