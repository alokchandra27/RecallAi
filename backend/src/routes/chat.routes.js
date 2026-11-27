const express = require("express");
const router = express.Router();
const chatController = require("../controllers/chat.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.post("/", authMiddleware.authUser, chatController.createChat);
router.get("/", authMiddleware.authUser, chatController.getAllChats);
router.get(
  "/:chatId/messages",
  authMiddleware.authUser,
  chatController.getChatMessages,
);

module.exports = router;