import { Schema, model, Document, Types } from "mongoose";

export interface IShop extends Document {
  name: string;
  category: string;
  ownerId: Types.ObjectId;
  gstNumber?: string;
  phone: string;
  address: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  isVerified: boolean;
  createdAt: Date;
}

const shopSchema = new Schema<IShop>(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    gstNumber: { type: String, trim: true },
    phone: { type: String, required: true, trim: true },
    address: {
      line1: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Shop = model<IShop>("Shop", shopSchema);
