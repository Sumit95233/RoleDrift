import mongoose from "mongoose";

let cachedPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    const err = new Error(process.env.VERCEL ? "Cloud DB pending: add MONGO_URI (free MongoDB Atlas M0 URI) in Vercel -> roledrift-api -> Settings -> Environment Variables, then redeploy." : "MONGO_URI is not configured in server/.env.");
    err.status = 503;
    throw err;
  }

  mongoose.set("strictQuery", true);

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(mongoUri, { serverSelectionTimeoutMS: 8000 })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((err) => {
        cachedPromise = null;
        throw err;
      });
  }

  return cachedPromise;
};
