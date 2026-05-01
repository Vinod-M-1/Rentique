import express from "express";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import {
  createBooking,
  checkoutCart,
  verifyPayment,
  getUserBookings,
  getBookingDetails,
  markAsReturned,
  getAllBookings,
  updateBookingStatus,
} from "../controllers/bookingController.js";

const router = express.Router();

// Protected Routes
router.post("/", verifyToken, createBooking);
router.post("/checkout", verifyToken, checkoutCart);
router.post("/verify-payment", verifyToken, verifyPayment);
router.get("/", verifyToken, getUserBookings);
router.get("/admin/all", verifyToken, verifyAdmin, getAllBookings);
router.get("/:id", verifyToken, getBookingDetails);
router.put("/:id/return", verifyToken, markAsReturned);

// Admin Only Routes
router.put("/:id/status", verifyToken, verifyAdmin, updateBookingStatus);

export default router;
