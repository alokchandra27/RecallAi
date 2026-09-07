const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const chatRoutes = require("./routes/chat.routes");

const app = express();
app.use(cookieParser());

const allowedOrigins = [
  "http://localhost:5173",
  // "https://prompt-vault-xi-umber.vercel.app" 
];

app.use(cors({
  origin: function (origin, callback) {
    // Postman ya server-to-server requests ke liye jinka origin nahi hota
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      return callback(new Error('CORS policy violation: This origin is not allowed.'), false);
    }
    return callback(null, true);
  },
  credentials: true,
}))

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

module.exports = app;
