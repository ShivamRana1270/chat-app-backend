// import Message from "../models/Message.js";

// export const sendMessage = async (req, res) => {
//   try {
//     const sender = req.user.id; // ✅ from token
//     const { receiver, text } = req.body; // ✅ no sender here

//     const message = await Message.create({
//       sender,
//       receiver,
//       text,
//     });

//     res.status(201).json(message);
//   } catch (error) {
//     res.status(500).json(error.message);
//   }
// };

// export const getMessages = async (req, res) => {
//   try {
//     const { sender, receiver } = req.query;

//     const messages = await Message.find({
//       $or: [
//         { sender, receiver },
//         { sender: receiver, receiver: sender },
//       ],
//     }).sort({ createdAt: 1 });

//     res.json(messages);
//   } catch (error) {
//     res.status(500).json(error.message);
//   }
// };

// export const getConversation = async (req, res) => {
//   try {
//     const userId = req.query.userId;
//     const otherUserId = req.params.id;

//     const messages = await Message.find({
//       $or: [
//         { sender: userId, receiver: otherUserId },
//         { sender: otherUserId, receiver: userId },
//       ],
//     }).sort({ createdAt: 1 });

//     res.json(messages);

//   } catch (error) {
//     console.log("ERROR:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };



import Message from "../models/Message.js";

// POST /api/messages — send a message via REST (optional, socket is primary)
export const sendMessage = async (req, res) => {
  try {
    const sender = req.user.id; // from auth middleware
    const { receiver, text } = req.body;

    const message = await Message.create({
      sender,
      receiver,
      text,
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/messages?sender=...&receiver=... — legacy query-param version (kept for reference)
export const getMessages = async (req, res) => {
  try {
    const { sender, receiver } = req.query;

    const messages = await Message.find({
      $or: [
        { sender, receiver },
        { sender: receiver, receiver: sender },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/messages/:id?userId=...
// FIX: This is the function that Chat.jsx actually calls — make sure the route points here
export const getConversation = async (req, res) => {
  try {
    const userId = req.query.userId;       // logged-in user (from query param)
    const otherUserId = req.params.id;     // other user (from URL param)

    if (!userId || !otherUserId) {
      return res.status(400).json({ message: "userId and id are required" });
    }

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.log("GET CONVERSATION ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};
