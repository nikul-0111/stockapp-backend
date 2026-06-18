import { Schema, model, Document, Types } from "mongoose";

export interface IProduct extends Document {
  name: string;
  description: string;
  sku: string;
  category: Types.ObjectId;
  supplier: Types.ObjectId;
  price: number;
  unit: string; // e.g. "kg", "carton", "piece", "litre"
  stock: number; // live stock count - this is the field the whole product hinges on
  imageUrl: string;
  isActive: boolean;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    supplier: { type: Schema.Types.ObjectId, ref: "Supplier", required: true },
    price: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    imageUrl: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text" });

export const Product = model<IProduct>("Product", productSchema);
