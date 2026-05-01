import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import clothRoutes from "./routes/clothes.js";
import cartRoutes from "./routes/cart.js";
import bookingRoutes from "./routes/bookings.js";
import adminRoutes from "./routes/admin.js";

// Load Environment Variables
dotenv.config();

// Initialize Express App
const app = express();
const PORT = process.env.PORT || 5000;

// ============= Middleware =============
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests and same-machine tooling
      if (!origin) return callback(null, true);
      const isLocalhostDevOrigin =
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);
      if (process.env.NODE_ENV !== "production" && isLocalhostDevOrigin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("CORS blocked: origin not allowed"));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============= Database Connection =============
connectDB();

// ============= API Routes =============
app.get("/", (req, res) => {
  res.json({
    message: "🎨 Cloth Rental API Server",
    version: "1.0.0",
    status: "Running",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      clothes: "/api/clothes",
      cart: "/api/cart",
      bookings: "/api/bookings",
      admin: "/api/admin",
    },
  });
});

// Auth Routes
app.use("/api/auth", authRoutes);

// User Routes
app.use("/api/users", userRoutes);

// Cloth Routes
app.use("/api/clothes", clothRoutes);

// Cart Routes
app.use("/api/cart", cartRoutes);

// Booking Routes
app.use("/api/bookings", bookingRoutes);

// Admin Routes
app.use("/api/admin", adminRoutes);

// ============= Error Handling =============
app.use(errorHandler);

// ============= Server Start =============
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║   🎊 Cloth Rental API Server Started     ║
║   🌐 http://localhost:${PORT}             ║
║   📊 Database: Connected                 ║
╚══════════════════════════════════════════╝
  `);
});

export default app;
