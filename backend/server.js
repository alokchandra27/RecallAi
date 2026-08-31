require("dotenv").config();
const app = require("./src/app");
const connectDB = require("./src/db/db");
const { initializeSocketServer } = require("./src/sockets/socket.server");
const httpServer = require("http").createServer(app);


connectDB();
initializeSocketServer(httpServer);

httpServer.listen(3000, () => {
  console.log("Server is running on port 3000");
});
