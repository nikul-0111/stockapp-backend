// Quick CLI script: `npm run seed`
// Populates categories, a supplier, and a handful of products so the
// frontend has real data to browse without manually using Postman first.
import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { Category } from "../models/Category.model";
import { Supplier } from "../models/Supplier.model";
import { Product } from "../models/Product.model";

async function seed() {
  await connectDB();

  await Promise.all([Category.deleteMany({}), Supplier.deleteMany({}), Product.deleteMany({})]);

  const categories = await Category.insertMany([
    { name: "Groceries", slug: "groceries" },
    { name: "Beverages", slug: "beverages" },
    { name: "Snacks", slug: "snacks" },
    { name: "Household", slug: "household" },
    { name: "Stationery", slug: "stationery" },
  ]);

  const supplier = await Supplier.create({
    name: "Vadodara Wholesale Depot",
    phone: "+919900112233",
    address: "GIDC Industrial Estate, Vadodara, Gujarat",
    rating: 4.7,
  });

  const byName = (name: string) => categories.find((c) => c.name === name)!._id;

  await Product.insertMany([
    { name: "Tata Salt", sku: "GRC-001", category: byName("Groceries"), supplier: supplier._id, price: 28, unit: "kg", stock: 500, description: "Iodised salt, 1kg pack" },
    { name: "Aashirvaad Atta", sku: "GRC-002", category: byName("Groceries"), supplier: supplier._id, price: 320, unit: "10kg bag", stock: 120, description: "Whole wheat flour" },
    { name: "Fortune Sunflower Oil", sku: "GRC-003", category: byName("Groceries"), supplier: supplier._id, price: 180, unit: "litre", stock: 200, description: "Refined sunflower oil" },
    { name: "Coca-Cola Crate", sku: "BEV-001", category: byName("Beverages"), supplier: supplier._id, price: 540, unit: "crate (24 btl)", stock: 80, description: "300ml glass bottles" },
    { name: "Bisleri Water 1L", sku: "BEV-002", category: byName("Beverages"), supplier: supplier._id, price: 220, unit: "carton (12 btl)", stock: 150, description: "Packaged drinking water" },
    { name: "Lays Classic", sku: "SNK-001", category: byName("Snacks"), supplier: supplier._id, price: 380, unit: "box (40 pcs)", stock: 60, description: "Potato chips, classic salted" },
    { name: "Parle-G Biscuit", sku: "SNK-002", category: byName("Snacks"), supplier: supplier._id, price: 410, unit: "box (96 pcs)", stock: 90, description: "Glucose biscuits" },
    { name: "Surf Excel 1kg", sku: "HHL-001", category: byName("Household"), supplier: supplier._id, price: 145, unit: "kg pack", stock: 70, description: "Detergent powder" },
    { name: "Harpic Toilet Cleaner", sku: "HHL-002", category: byName("Household"), supplier: supplier._id, price: 95, unit: "bottle (500ml)", stock: 110, description: "Bathroom cleaner" },
    { name: "Classmate Notebook Pack", sku: "STN-001", category: byName("Stationery"), supplier: supplier._id, price: 480, unit: "pack of 10", stock: 40, description: "200 page ruled notebooks" },
  ]);

  console.log("[seed] Done. Categories, supplier and products created.");
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
