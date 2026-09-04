const chatModel = require("../models/chat.model");


async function createChat(req, res) {
  const { title } = req.body;
  const user = req.user;

  if (!user || !user._id) {
    return res.status(401).json({ message: "Unauthorized. Please log in." });
  }

  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  const chat = await chatModel.create({
    title,
    user: user._id,
  });

  res.status(201).json({
    message: "Chat created successfully",
    chat: {
      _id: chat._id,
      title: chat.title,
      user: chat.user,
      name: user.fullName.firstName + " " + user.fullName.lastName,
      email: user.email,
      lastActivity: chat.lastActivity,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
    },
  });
}

async function getAllChats(req, res) {
  const user = req.user;

  if (!user || !user._id) {
    return res.status(401).json({ message: "Unauthorized. Please log in." });
  }

  const chats = await chatModel.find({ user: user._id }).sort({ lastActivity: -1 });

  res.status(200).json({
    message: "Chats retrieved successfully",
    chats: chats.map(chat => ({
      _id: chat._id,
      title: chat.title,
      lastActivity: chat.lastActivity,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
      user: {
        _id: user._id,
        name: user.fullName.firstName + " " + user.fullName.lastName,
        email: user.email,
      },
    })),
  });
}

module.exports = {
  createChat,getAllChats
};
