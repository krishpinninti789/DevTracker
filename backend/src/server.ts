import "dotenv/config";
import app from "./app.js";

const SERVER_PORT = process.env.PORT || 5000;

app.listen(SERVER_PORT, () => {
  console.log("App server is running on port : " + SERVER_PORT);
});
