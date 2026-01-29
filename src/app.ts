import "dotenv/config";
import express, { Application } from "express";
import routes from "./routes";
import { errorHandler } from "./middleware/errorHandler";

const app: Application = express();
const port = process.env.PORT || 3000;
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
