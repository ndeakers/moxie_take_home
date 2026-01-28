import "dotenv/config";
import express, { Application } from "express";
import routes from "./routes";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler";

const app: Application = express();
const port = process.env.PORT || 3000;
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3005",
    credentials: true,
  })
);
app.use(express.json());
app.use("/", routes);

app.get("/", (_req, res) => {
  res.send("Hello There!");
});

// error handler middleware
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
