import { Schema, model, Document, Types } from "mongoose";
import { DeliverySlot, OrderStatus, PaymentMethod, PaymentStatus } from "../types";

export interface IOrderItem {
  product: Types.ObjectId;
  name: string;
  unit: string;
  price: number; // unit price at time of order (snapshot, so later price changes don't rewrite history)
  quantity: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  shop: Types.ObjectId;
  placedBy: Types.ObjectId;
  items: IOrderItem[];
  itemsSubtotal: number;
  deliverySlot: DeliverySlot;
  deliveryCharge: number;
  totalAmount: number;
  deliveryAddress: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  statusHistory: { status: OrderStatus; at: Date }[];
  createdAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    unit: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    shop: { type: Schema.Types.ObjectId, ref: "Shop", required: true },
    placedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    itemsSubtotal: { type: Number, required: true },
    deliverySlot: { type: String, enum: ["1hr", "2hr", "5hr"], required: true },
    deliveryCharge: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    deliveryAddress: {
      line1: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "packed", "out_for_delivery", "delivered", "cancelled"],
      default: "pending",
    },
    paymentMethod: { type: String, enum: ["COD", "UPI", "CARD"], required: true },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "refunded"], default: "unpaid" },
    statusHistory: {
      type: [{ status: String, at: Date }],
      default: [],
    },
  },
  { timestamps: true }
);

export const Order = model<IOrder>("Order", orderSchema);
