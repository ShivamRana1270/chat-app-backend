// import express from "express";
// import {
//   sendMessage,
//   getMessages,
//   getConversation
// } from "../controllers/messageController.js";

// import { protect } from "../middleware/authMiddleware.js";



// const router = express.Router();

// router.post("/", protect, sendMessage);
// router.get("/", protect, getMessages);
// // router.get("/:id", getConversation);

// export default router;


import express from "express";
import { sendMessage, getMessages, getConversation } from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js"; // adjust path if different

const router = express.Router();

// GET /api/messages/:id?userId=...  — used by Chat.jsx to load a conversation
// FIX: was pointing to getMessages (wrong), now correctly points to getConversation
router.get("/:id", protect, getConversation);

// POST /api/messages — send via REST (optional; socket handles sending in real-time)
router.post("/", protect, sendMessage);

export default router;
