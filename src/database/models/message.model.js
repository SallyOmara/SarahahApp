import mongoose from "mongoose";

const messageSchema = mongoose.Schema({
  message: {
    type: String,
    required: true,
  },
  image: {
    type: String,
  },
  receiverId: {
    type: mongoose.ObjectId,
    ref: "users",
  },
});

export const messageModel = mongoose.model("messages", messageSchema);
