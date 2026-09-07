const { Server } = require("socket.io");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const aiService = require("../services/ai.service");
const messageModel = require("../models/message.model");
const {
  createVectorMemory,
  queryVectorMemory,
} = require("../services/vector.service");


function initializeSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: [
        "http://localhost:5173",
      ],
      allowedHeaders: ["Authorization", "Content-Type"],
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    const cookies = cookie.parse(socket.handshake.headers?.cookie || "");
    console.log("Socket handshake cookies:", cookies);

    if (!cookies.token) {
      //   console.log("No cookies found in the handshake with socketio.");
      return next(new Error("Authentication error: No cookies found"));
    }

    try {
      const decoded = jwt.verify(cookies.token, process.env.JWT_SECRET);
      const user = await userModel.findById(decoded.id);

      socket.user = user;
      next();
    } catch (error) {
      //   console.log("Error verifying JWT token:", error);
      return next(new Error("Authentication error: Invalid token"));
    }
  });


  io.on("connection", (socket) => {
    // console.log("Authenticated user:", socket.user);
    // console.log("New socket connection:", socket.id);

    // socket.on("disconnect", () => {
    //   console.log("A user disconnected:", socket.id);
    // });

    socket.on("ai-message", async (messagePayload) => {
      console.log("Received ai-message event:", messagePayload);

      /*
      const message = await messageModel.create({
        user: socket.user._id,
        chat: messagePayload.chat,
        content: messagePayload.content,
        role: "user_input",
      });

      const vectors = await aiService.generateVectorAiResponse(
        messagePayload.content,
      );

      */

      /* Optimization hori hais idhr isliye baki code commeNT HAI */

      const [message, vectors] = await Promise.all([
        messageModel.create({
          user: socket.user._id,
          chat: messagePayload.chat,
          content: messagePayload.content,
          role: "user_input",
        }),
        aiService.generateVectorAiResponse(messagePayload.content)
      ]); //promise and all dono ko sth mn chlega and wait krega bs kiska kitna time lagega

      

      await createVectorMemory({
        vectors,
        messageId: message._id.toString(),
        metadata: {
          userId: socket.user._id.toString(),
          chatId: messagePayload.chat.toString(),
          text: messagePayload.content,
          name: socket.user.fullName.firstName + " " + socket.user.fullName.lastName,
          email: socket.user.email,
          createdAt: message.createdAt.toISOString(),
          role: message.role,
          
        },
      });

    

      // console.log("Generated vector embeddings:", vectors);

      /*

      const queryResults = await queryVectorMemory({
        queryVector: vectors,
        limit: 3,
        metadata: {
          userId: socket.user._id.toString(),

        },
      });

      console.log("Query results from vector memory:", queryResults);

      const chatHistory = await messageModel
        .find({
          chat: messagePayload.chat,
        })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
        .exec();

        chatHistory.reverse(); // Reverse the order to have the oldest message first

      console.log("CHAT HISTORY LENGTH:", chatHistory.length);
      console.log("CHAT HISTORY:", chatHistory);

      // console.log(
      //   "chatHistory :",
      //   chatHistory.map((item) => {
      //     return {
      //      type: item.role,
      //      content: [
      //        {
      //           type: "text",
      //           text: item.content,
      //        },
      //      ],
      //     };
      //   }),
      // );


      */

      const [queryResults, chatHistory] = await Promise.all([
        queryVectorMemory({
          queryVector: vectors,
          limit: 3,
          metadata: {
            userId: socket.user._id.toString(),
          },
        }),
        messageModel
          .find({
            chat: messagePayload.chat,
          })
          .sort({ createdAt: -1 })
          .limit(10)
          .lean()
          .exec(),
      ]);

      chatHistory.reverse(); // Reverse the order to have the oldest message first

      const ShortTermMemory = chatHistory.map((item) => {
        return {
          role: item.role === "user_input" ? "user" : "model",
          parts: [
            {
              text: item.content,
            },
          ],
        };
      });

      const LongTermMemory = [
        {
          role: "SYSTEM",
          parts: [
            {
              text: `These are some previous messages from the chat, use them to generate a more relevant response.
                  ${queryResults.map((item) => item.metadata.text).join("\n")}`,
            },
          ],
        },
      ];

      //  console.log("ShortTermMemory:", [...ShortTermMemory]);
      //   console.log("LongTermMemory:", [...LongTermMemory]);

      try {
        const aiResponse = await aiService.generateAIResponse([
          ...LongTermMemory,
          ...ShortTermMemory,
        ]);
        // console.log("AI response generated:", aiResponse);

        /*

        const responseMessage = await messageModel.create({
          user: socket.user._id,
          chat: messagePayload.chat,
          content: aiResponse,
          role: "model_output",
        });

        const responseVectors =
          await aiService.generateVectorAiResponse(aiResponse);


          */

      
        socket.emit("ai-response", {
          content: aiResponse,
          chat: messagePayload.chat,
        });

            const [responseMessage, responseVectors] = await Promise.all([
          messageModel.create({
            user: socket.user._id,
            chat: messagePayload.chat,
            content: aiResponse,
            role: "model_output",
          }),
          aiService.generateVectorAiResponse(aiResponse),
        ]);

        

        await createVectorMemory({
          vectors: responseVectors,
          messageId: responseMessage._id.toString(),
          metadata: {
            userId: socket.user._id.toString(),
            chatId: messagePayload.chat.toString(),
            text: aiResponse,
            name:
              socket.user.fullName.firstName +
              " " +
              socket.user.fullName.lastName,
            email: socket.user.email,
            createdAt: responseMessage.createdAt.toISOString(),
            role: responseMessage.role,
          },
        });


      } catch (error) {
        console.error("Error generating AI response:", error);
        socket.emit("ai-response-error", {
          error: "Failed to generate AI response",
        });
      }
    });
  });
}

module.exports = {
  initializeSocketServer,
};
