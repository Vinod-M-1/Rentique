import mongoose from "mongoose";

const connectDB = async () => {
  const candidates = process.env.NODE_ENV === "production"
    ? [process.env.MONGODB_URI]
    : [process.env.MONGODB_LOCAL, process.env.MONGODB_URI];

  let lastError = null;

  for (const uri of candidates) {
    if (!uri) continue;

    try {
      await mongoose.connect(uri);
      console.log("MongoDB Connected Successfully");
      return;
    } catch (error) {
      lastError = error;
      const label = uri.includes("localhost") ? "MONGODB_LOCAL" : "MONGODB_URI";
      console.error(`MongoDB connection failed for ${label}:`, error.message);
    }
  }

  console.error("MongoDB Connection Error:", lastError?.message || "No valid Mongo URI configured");
  process.exit(1);
};

export default connectDB;
