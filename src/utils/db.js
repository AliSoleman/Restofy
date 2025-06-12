import mongoose from "mongoose";

const MONGODB_URL = process.env.MONGO_DB;

const connect = async () => {
  const connectionState = await mongoose.connection.readyState;
  if (connectionState === 2) {
    console.log("Connecting .. ");
    return;
  }

  if (connectionState === 1) {
    console.log("Already connected ..");
    return;
  }

  try {
    const connectready = await mongoose.connect(MONGODB_URL, {
      dbName: "mytest",
      bufferCommands: true,
    });
    if (connectready) { console.log("✅ Connected to MongoDB"); }
    else {
      console.log("connectready is not exis")
    }
  } catch (error) {
    console.log("❌ MongoDB connection error: " + error.message);
  }
};

export default connect;

