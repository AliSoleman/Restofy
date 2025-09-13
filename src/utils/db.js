// utils/db.ts
import mongoose from "mongoose";

// Support both MONGODB_URI and MONGO_DB for compatibility
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_DB;

if (!MONGODB_URI) {
  throw new Error("❌ Please define the MONGODB_URI or MONGO_DB environment variable");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const connect = async () => {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      dbName: "RestofyTeam",
      bufferCommands: false,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    }).then((mongoose) => {
      console.log("✅ Connected to MongoDB");
      return mongoose;
    }).catch((err) => {
      console.error("❌ MongoDB connection error:", err.message);
      throw err;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

export default connect;
