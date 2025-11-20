import "dotenv/config.js";
import express from "express";
import http from "http";
import cors from "cors";
import { Server as SocketIOServer } from "socket.io";
import { connectDB } from "./config/db.js";
// const connectDB = require("./config/db");

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import jwt from "jsonwebtoken";
import { Message } from "./models/Message.js";

const app = express();
const server = http.createServer(app);

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true
  })
);
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);

app.get("/", (req, res) => {
  res.send("Chat app backend running");
});

// Socket.io
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// userId -> socketId
const onlineUsers = new Map();

// auth middleware for sockets
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error("No token"));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = { id: decoded.id, username: decoded.username };
    next();
  } catch (err) {
    console.error("Socket auth error:", err.message);
    next(new Error("Authentication error"));
  }
});

io.on("connection", (socket) => {
  const { id: userId, username } = socket.user;
  console.log("User connected:", username, userId, socket.id);

  onlineUsers.set(userId, socket.id);

  // Notify all clients about online users
  io.emit("onlineUsers", Array.from(onlineUsers.keys()));

  // Join public room
  socket.join("public");

  // join_public_room
  socket.on("join_public_room", () => {
    socket.join("public");
  });

  // send_public_message
  socket.on("send_public_message", async (content) => {
    if (!content || !content.trim()) return;
    try {
      const msg = await Message.create({
        sender: userId,
        receiver: null,
        roomType: "public",
        content
      });

      const payload = {
        _id: msg._id,
        content: msg.content,
        roomType: msg.roomType,
        createdAt: msg.createdAt,
        sender: { _id: userId, username }
      };

      io.to("public").emit("new_public_message", payload);
    } catch (err) {
      console.error("Error saving public message:", err);
    }
  });

  // send_private_message
  socket.on("send_private_message", async ({ toUserId, content }) => {
    if (!toUserId || !content || !content.trim()) return;
    try {
      const msg = await Message.create({
        sender: userId,
        receiver: toUserId,
        roomType: "private",
        content
      });

      const chatId =
        userId < toUserId
          ? `${userId}_${toUserId}`
          : `${toUserId}_${userId}`;

      const payload = {
        _id: msg._id,
        content: msg.content,
        roomType: msg.roomType,
        createdAt: msg.createdAt,
        chatId,
        sender: { _id: userId, username },
        receiver: toUserId
      };

      // emit to sender
      socket.emit("new_private_message", payload);

      // emit to receiver if online
      const receiverSocketId = onlineUsers.get(toUserId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("new_private_message", payload);
      }
    } catch (err) {
      console.error("Error saving private message:", err);
    }
  });

  // typing indicator
  socket.on("typing", ({ chatType, toUserId, isTyping }) => {
    if (chatType === "public") {
      // broadcast to others in public room
      socket.to("public").emit("typing", {
        chatType,
        username,
        isTyping
      });
    } else if (chatType === "private" && toUserId) {
      const receiverSocketId = onlineUsers.get(toUserId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("typing", {
          chatType,
          fromUserId: userId,
          username,
          isTyping
        });
      }
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", username);
    onlineUsers.delete(userId);
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  });
});

// Start server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
