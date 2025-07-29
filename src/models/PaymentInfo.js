import { Schema } from "mongoose";
import mongoose from "mongoose";
const payment_info_Schema = new Schema(
  {
   paymentIntent: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    status: { type: String, required: true ,default :"Not-Payed" },
    currency: { type: String, required: true },
    customerEmail: {
      type: String,
      required: true,
    },
    userId: { type: String, ref: "User" },
    region: { type: String },
  },
  {
    timestamps: true,
  }
);
const PaymentInfo =
  mongoose.models.PaymentInfo ||
  mongoose.model("PaymentInfo", payment_info_Schema);
export default PaymentInfo;
