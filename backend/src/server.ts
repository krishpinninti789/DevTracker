import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const SERVER_PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  await connectDB();
  app.listen(SERVER_PORT, async () => {
    console.log("App server is running on port : " + SERVER_PORT);
  });
};

startServer();
