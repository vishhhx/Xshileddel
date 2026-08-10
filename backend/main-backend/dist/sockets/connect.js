"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIo = exports.SocketIo = void 0;
const socket_io_1 = require("socket.io");
const utils_1 = require("../utils");
let io;
const SocketIo = async (httpServer) => {
    io = new socket_io_1.Server(httpServer, {
        cookie: true,
        cors: utils_1.corsConfig,
    });
    io.use(async (socket, next) => {
        const cookies = socket.handshake.headers.cookie;
        if (cookies) {
            const token = (0, utils_1.getCookieValueSocket)(cookies, "__session");
            if (!token) {
                console.error("Authentication error: Token missing");
                return next(new Error("Authentication error: Token missing"));
            }
            try {
                const authHelper = new utils_1.AuthHelper();
                socket.data.user = await authHelper.verifyUser(token);
            }
            catch (error) {
                console.error("Authentication error: Invalid token", error.message);
                return next(new Error("Authentication error: Invalid token"));
            }
        }
        else {
            socket.data.user = null;
        }
        next();
    });
    const redisservice = new utils_1.RedisService();
    io.on("connection", async (socket) => {
        const user = socket.data.user;
        if (user) {
            console.log(`connected: ${user.userId}`);
            await redisservice.addUserSocket(user.userId, socket.id);
        }
        else {
            console.log("container connected", socket.id);
        }
        socket.on("disconnect", async (reason) => {
            if (user) {
                console.log(`disconnected: ${user.userId} - ${reason}`);
                await redisservice.removeUserSocket(user.userId, socket.id);
            }
            else {
                console.log(`container disconnected: ${socket.id} - ${reason}`);
            }
        });
    });
    return io;
};
exports.SocketIo = SocketIo;
const getIo = () => {
    if (!io) {
        throw new Error("Socket.io is not initialized. Call SocketIo() first.");
    }
    return io;
};
exports.getIo = getIo;
