const { Server } = require("socket.io");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const chatModel = require("../models/chat.model");
const messageModel = require("../models/message.model");
const aiService = require("../services/ai.service");
const {
  createVectorMemory,
  queryVectorMemory,
} = require("../services/vector.service");

function initializeSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: ["http://localhost:5173", "https://recall-ai-5m6t.vercel.app"],
      allowedHeaders: ["Authorization", "Content-Type"],
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    const cookies = cookie.parse(socket.handshake.headers?.cookie || "");
    const authToken = socket.handshake.auth?.token;
    const authorization = socket.handshake.headers?.authorization;
    const bearerToken = authorization?.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;
    const token = authToken || bearerToken || cookies.token;

    if (!token) {
      return next(new Error("Authentication error: Please log in"));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await userModel.findById(decoded.id);

      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      socket.user = user;
      return next();
    } catch (error) {
      return next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("ai-message", async (messagePayload = {}) => {
      const chatId = messagePayload.chat;
      const content =
        typeof messagePayload.content === "string"
          ? messagePayload.content.trim()
          : "";

      if (!chatId || !content) {
        socket.emit("ai-response-error", {
          chat: chatId,
          error: "A conversation and message are required.",
        });
        return;
      }

      try {
        const chat = await chatModel.findOne({
          _id: chatId,
          user: socket.user._id,
        });

        if (!chat) {
          socket.emit("ai-response-error", {
            chat: chatId,
            error: "Conversation not found.",
          });
          return;
        }

        const userMessage = await messageModel.create({
          user: socket.user._id,
          chat: chat._id,
          content,
          role: "user_input",
        });

        await chatModel.updateOne(
          { _id: chat._id },
          { $set: { lastActivity: userMessage.createdAt } },
        );

        let queryResults = [];
        try {
          const vectors = await aiService.generateVectorAiResponse(content);
          await createVectorMemory({
            vectors,
            messageId: userMessage._id.toString(),
            metadata: {
              userId: socket.user._id.toString(),
              chatId: chat._id.toString(),
              text: content,
              name: `${socket.user.fullName.firstName} ${socket.user.fullName.lastName}`,
              email: socket.user.email,
              createdAt: userMessage.createdAt.toISOString(),
              role: userMessage.role,
            },
          });
          queryResults = await queryVectorMemory({
            queryVector: vectors,
            limit: 3,
            metadata: { userId: socket.user._id.toString() },
          });
        } catch (error) {
          console.error("Vector memory unavailable; continuing chat:", error);
        }

        const chatHistory = await messageModel
          .find({ chat: chat._id, user: socket.user._id })
          .sort({ createdAt: -1 })
          .limit(10)
          .lean();

        chatHistory.reverse();
        const historyContents = chatHistory.map((item) => ({
          role: item.role === "user_input" ? "user" : "model",
          parts: [{ text: item.content }],
        }));
        const relevantMemories = queryResults
          .map((item) => item.metadata?.text)
          .filter(Boolean);

        if (relevantMemories.length > 0) {
          historyContents.unshift({
            role: "user",
            parts: [
              {
                text: `Relevant saved context:\n${relevantMemories.join("\n")}`,
              },
            ],
          });
        }

        const aiResponse = await aiService.generateAIResponse(historyContents);
        const responseMessage = await messageModel.create({
          user: socket.user._id,
          chat: chat._id,
          content: aiResponse,
          role: "model_output",
        });

        await chatModel.updateOne(
          { _id: chat._id },
          { $set: { lastActivity: responseMessage.createdAt } },
        );

        socket.emit("ai-response", {
          content: responseMessage.content,
          chat: chat._id.toString(),
          messageId: responseMessage._id.toString(),
          createdAt: responseMessage.createdAt,
        });

        try {
          const responseVectors =
            await aiService.generateVectorAiResponse(aiResponse);
          await createVectorMemory({
            vectors: responseVectors,
            messageId: responseMessage._id.toString(),
            metadata: {
              userId: socket.user._id.toString(),
              chatId: chat._id.toString(),
              text: aiResponse,
              name: `${socket.user.fullName.firstName} ${socket.user.fullName.lastName}`,
              email: socket.user.email,
              createdAt: responseMessage.createdAt.toISOString(),
              role: responseMessage.role,
            },
          });
        } catch (error) {
          console.error("Could not save AI response to vector memory:", error);
        }
      } catch (error) {
        console.error("Error handling AI message:", error);
        socket.emit("ai-response-error", {
          chat: chatId,
          error: "Failed to generate AI response. Please try again.",
        });
      }
    });
  });
}

module.exports = {
  initializeSocketServer,
};
