import express from "express";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import { getUserProfile, updateUserProfile, getAllUsers, getUserById, toggleUserStatus } from "../controllers/userController.js";

const router = express.Router();

router.get("/profile", verifyToken, getUserProfile);
router.put("/profile", verifyToken, updateUserProfile);

// Admin Only
router.get("/", verifyToken, verifyAdmin, getAllUsers);
router.get("/:id", verifyToken, verifyAdmin, getUserById);
router.put("/:id/toggle", verifyToken, verifyAdmin, toggleUserStatus);

export default router;
