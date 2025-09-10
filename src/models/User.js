import mongoose from "mongoose";

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: false,
    },
    name: {
      type: String,
      unique: true,
      required: true,
    },
    role : {
      type : String
    },
    //forget password
    resetCode: {
      type: String
    },
    resetCodeExpires: {
      type: Date
    },
    resetAttemptCount: {
      type: Number,
      default: 0
    },
    resetLastAttempt: {
      type: Date
    },

    resetCodeSentAt: {
      type: Date
    },
  },
);

export default mongoose.models.User || mongoose.model("User", userSchema);