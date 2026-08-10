import express, { Application } from "express";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import cors from "cors";
import { corsConfig } from "./utils";
import { authRouter } from "./routes";
import { connectRouter } from "./routes/connect";
import { gmailRouter } from "./routes/gmail";
import { linkRouter } from "./routes/linkRoutes";
import { settingRouter } from "./routes/setting";
import { bannerRouter } from "./routes/banner";
const app: Application = express();
const httpServer = createServer(app);

app.use(cors(corsConfig));
app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
  })
);
app.use(cookieParser());
app.get("/api/v1/health", (req, res) => {
  res.send("all cool and running well");
});
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/connect", connectRouter);
app.use("/api/v1/gmail", gmailRouter);
app.use("/api/v1/link", linkRouter);
app.use("/api/v1/settings", settingRouter);
app.use("/api/v1/banner",bannerRouter)
export { httpServer };
