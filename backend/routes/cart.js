import express from "express";
import { verifyToken } from "../middleware/auth.js";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  checkDateAvailability,
} from "../controllers/cartController.js";

const router = express.Router();

// Protected Routes
router.get("/", verifyToken, getCart);
router.post("/add", verifyToken, addToCart);
router.put("/:itemId", verifyToken, updateCartItem);
router.delete("/:itemId", verifyToken, removeFromCart);
router.delete("/", verifyToken, clearCart);

// Public Route - Check availability
router.get("/check-availability", checkDateAvailability);

export default router;
