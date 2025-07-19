import mongoose from "mongoose";

const RestaurantSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      unique: true
    },
    logo: {
      type: String,
      default: ""
    },
    info: {
      type: String,
      default: ""
    },
    open: {
      type: Boolean,
      default: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    time: {
      type: Date,
    },
  },
  { timestamps: true } // Added timestamps option
);
const Restaurant = mongoose.models.Restaurant || mongoose.model("Restaurant", RestaurantSchema);

export default Restaurant;