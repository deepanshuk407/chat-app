import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { User } from "../models/User.js";

const router = express.Router();

// GET /api/users
router.get("/", authMiddleware, async (req, res) => {
  try {
    const users = await User.find({})
      .select("_id username email createdAt");
    res.json(users);
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
