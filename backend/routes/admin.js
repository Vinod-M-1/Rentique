import express from "express";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import {
  getDashboardStats,
  getInventoryReport,
  getUserAnalytics,
  updateClothAvailability,
} from "../controllers/adminController.js";

const router = express.Router();

// All routes require Admin authentication
router.use(verifyToken, verifyAdmin);

// Admin Dashboard Stats
router.get("/stats", getDashboardStats);

// Inventory Report
router.get("/inventory", getInventoryReport);

// User Analytics
router.get("/analytics/users", getUserAnalytics);

// Update Cloth Availability
router.put("/clothes/:id/availability", updateClothAvailability);

export default router;
