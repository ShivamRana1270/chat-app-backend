// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import http from "http";
// import { Server } from "socket.io";

// // Routes
// import authRoutes from "./routes/authRoutes.js";
// import messageRoutes from "./routes/messageRoutes.js";
// import uploadRoutes from "./routes/uploadRoutes.js";

// // Model
// import Message from "./models/Message.js";

// // DB
// import connectDB from "./config/db.js";

// dotenv.config();

// const app = express();
// const server = http.createServer(app);

// // 🔥 SOCKET SETUP
// const io = new Server(server, {
//   cors: { origin: "*" },
// });

// // Middleware
// app.use(cors());
// app.use(express.json());

// // Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/messages", messageRoutes);
// app.use("/api/upload", uploadRoutes);
// app.use("/uploads", express.static("uploads"));

// // ---------------- SOCKET LOGIC ----------------

// // 🔥 Store online users
// const onlineUsers = {}; // userId -> socketId

// io.on("connection", (socket) => {
//   console.log("✅ User connected:", socket.id);

//   // 🔹 USER JOIN
//   socket.on("join", (userId) => {
//     if (!userId) return;

//     onlineUsers[userId] = socket.id;

//     console.log("🟢 Online users:", onlineUsers);

//     io.emit("onlineUsers", Object.keys(onlineUsers));
//   });

//   // 🔥 SEND MESSAGE (TEXT + FILE)
//   socket.on("sendMessage", async (data) => {
//     try {
//       const { sender, receiver, text, file } = data;

//       const message = await Message.create({
//         sender: sender,
//         receiver: receiver,
//         text,
//         file,
//       });

//       const receiverSocketId = onlineUsers[receiver];

//       // ✅ send to receiver
//       if (receiverSocketId) {
//         io.to(receiverSocketId).emit("receiveMessage", message);
//       }

//       // ✅ send back to sender
//       // const senderSocketId = onlineUsers[sender];
//       // if (senderSocketId) {
//       //   io.to(senderSocketId).emit("receiveMessage", message);
//       // }

//     } catch (error) {
//       console.log("❌ Socket error:", error.message);
//     }
//   });

//   // 🔥 TYPING START
//   socket.on("typing", ({ sender, receiver }) => {
//     const receiverSocketId = onlineUsers[receiver];

//     if (receiverSocketId) {
//       io.to(receiverSocketId).emit("typing", sender);
//     }
//   });

//   // 🔥 TYPING STOP
//   socket.on("stopTyping", ({ sender, receiver }) => {
//     const receiverSocketId = onlineUsers[receiver];

//     if (receiverSocketId) {
//       io.to(receiverSocketId).emit("stopTyping");
//     }
//   });

//   // 🔹 DISCONNECT
//   socket.on("disconnect", () => {
//     console.log("❌ User disconnected:", socket.id);

//     for (let userId in onlineUsers) {
//       if (onlineUsers[userId] === socket.id) {
//         delete onlineUsers[userId];
//       }
//     }

//     io.emit("onlineUsers", Object.keys(onlineUsers));
//   });
// });

// // ---------------- START SERVER ----------------

// // Connect DB
// connectDB();

// // Start server
// const PORT = process.env.PORT || 5000;

// server.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
// });


import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

// Routes
import authRoutes from "./routes/authRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

// Model
import Message from "./models/Message.js";

// DB
import connectDB from "./config/db.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// SOCKET SETUP
const io = new Server(server, {
  cors: { origin: "*" },
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/uploads", express.static("uploads"));

// ---------------- SOCKET LOGIC ----------------

// Store online users: userId -> socketId
const onlineUsers = {};

io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  // USER JOIN
  socket.on("join", (userId) => {
    if (!userId) return;

    onlineUsers[userId] = socket.id;
    console.log("🟢 Online users:", onlineUsers);

    io.emit("onlineUsers", Object.keys(onlineUsers));
  });

  // SEND MESSAGE (TEXT + FILE)
  socket.on("sendMessage", async (data) => {
    try {
      const { sender, receiver, text, file } = data;

      const message = await Message.create({
        sender,
        receiver,
        text,
        file,
      });

      const receiverSocketId = onlineUsers[receiver];
      const senderSocketId = onlineUsers[sender];

      // Send to receiver
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receiveMessage", message);
      }

      // FIX: Send back to sender so they get the DB version (with _id, createdAt, etc.)
      if (senderSocketId) {
        io.to(senderSocketId).emit("receiveMessage", message);
      }

    } catch (error) {
      console.log("❌ Socket error:", error.message);
    }
  });

  // TYPING START
  socket.on("typing", ({ sender, receiver }) => {
    const receiverSocketId = onlineUsers[receiver];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("typing", sender);
    }
  });

  // TYPING STOP
  socket.on("stopTyping", ({ sender, receiver }) => {
    const receiverSocketId = onlineUsers[receiver];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("stopTyping");
    }
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);

    for (let userId in onlineUsers) {
      if (onlineUsers[userId] === socket.id) {
        delete onlineUsers[userId];
      }
    }

    io.emit("onlineUsers", Object.keys(onlineUsers));
  });
});

// ---------------- START SERVER ----------------

connectDB();

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
