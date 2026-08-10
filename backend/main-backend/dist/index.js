"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const app_1 = require("./app");
const sockets_1 = require("./sockets");
const config_1 = require("./config");
const workers_1 = require("./core/workers");
dotenv_1.default.config({});
const startserver = async () => {
    const port = process.env.PORT;
    try {
        await (0, config_1.ConnectToRedis)();
        await (0, sockets_1.SocketIo)(app_1.httpServer);
        await (0, config_1.connectDb)();
        (0, workers_1.listenToEmail)();
        app_1.httpServer.listen(port, () => {
            console.log(`server is listening at the port ${port}`);
        });
    }
    catch (error) { }
};
startserver();
