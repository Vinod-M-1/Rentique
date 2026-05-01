import express from "express";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import upload from "../utils/multerConfig.js";
import {
  getAllClothes,
  getClothById,
  createCloth,
  updateCloth,
  deleteCloth,
} from "../controllers/clothController.js";

const router = express.Router();

// Public Routes
router.get("/", getAllClothes);
router.get("/:id", getClothById);

// Admin Only Routes
router.post("/", verifyToken, verifyAdmin, upload.single("image"), createCloth);
router.put("/:id", verifyToken, verifyAdmin, upload.single("image"), updateCloth);
router.delete("/:id", verifyToken, verifyAdmin, deleteCloth);

export default router;
