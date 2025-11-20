import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // null => public
    roomType: { type: String, enum: ["public", "private"], required: true },
    content: { type: String, required: true }
  },
  { timestamps: true }
);

export const Message = mongoose.model("Message", messageSchema);
