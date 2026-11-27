const chatModel = require("../models/chat.model");
const messageModel = require("../models/message.model");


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

async function getChatMessages(req, res) {
  const user = req.user;

  if (!user || !user._id) {
    return res.status(401).json({ message: "Unauthorized. Please log in." });
  }

  const chat = await chatModel.findOne({
    _id: req.params.chatId,
    user: user._id,
  });

  if (!chat) {
    return res.status(404).json({ message: "Conversation not found." });
  }

  const messages = await messageModel
    .find({ chat: chat._id, user: user._id })
    .sort({ createdAt: 1 })
    .lean();

  res.status(200).json({
    message: "Messages retrieved successfully",
    messages: messages.map((item) => ({
      _id: item._id,
      content: item.content,
      role: item.role,
      createdAt: item.createdAt,
    })),
  });
}

module.exports = {
  createChat,
  getAllChats,
  getChatMessages,
};
