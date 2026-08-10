"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpServer = void 0;
const express_1 = __importDefault(require("express"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const http_1 = require("http");
const cors_1 = __importDefault(require("cors"));
const utils_1 = require("./utils");
const routes_1 = require("./routes");
const connect_1 = require("./routes/connect");
const gmail_1 = require("./routes/gmail");
const linkRoutes_1 = require("./routes/linkRoutes");
const setting_1 = require("./routes/setting");
const banner_1 = require("./routes/banner");
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
exports.httpServer = httpServer;
app.use((0, cors_1.default)(utils_1.corsConfig));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({
    extended: true,
}));
app.use((0, cookie_parser_1.default)());
app.get("/api/v1/health", (req, res) => {
    res.send("all cool and running well");
});
app.use("/api/v1/auth", routes_1.authRouter);
app.use("/api/v1/connect", connect_1.connectRouter);
app.use("/api/v1/gmail", gmail_1.gmailRouter);
app.use("/api/v1/link", linkRoutes_1.linkRouter);
app.use("/api/v1/settings", setting_1.settingRouter);
app.use("/api/v1/banner", banner_1.bannerRouter);
