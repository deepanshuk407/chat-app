import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { Message } from "../models/Message.js";

const router = express.Router();

// helper to parse chatId
const parseChatId = (chatId) => {
  if (chatId === "public") return { type: "public" };
  const [u1, u2] = chatId.split("_");
  return { type: "private", u1, u2 };
};

// GET /api/messages/:chatId
router.get("/:chatId", authMiddleware, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { type, u1, u2 } = parseChatId(chatId);
    let query = {};

    if (type === "public") {
      query = { roomType: "public" };
    } else {
      query = {
        roomType: "private",
        $or: [
          { sender: u1, receiver: u2 },
          { sender: u2, receiver: u1 }
        ]
      };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: 1 })
      .populate("sender", "username")
      .populate("receiver", "username");

    res.json(messages);
  } catch (err) {
    console.error("Get messages error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
