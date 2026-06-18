import { Schema, model, Document } from "mongoose";

export interface ISupplier extends Document {
  name: string;
  phone: string;
  address: string;
  rating: number;
}

const supplierSchema = new Schema<ISupplier>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
  },
  { timestamps: true }
);

export const Supplier = model<ISupplier>("Supplier", supplierSchema);
