"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getClient = exports.ConnectToRedis = void 0;
const redis_1 = require("redis");
let client;
const ConnectToRedis = async () => {
    client = (0, redis_1.createClient)({
        socket: {
            host: "127.0.0.1",
            port: 6379,
        },
    });
    try {
        await client.connect();
        console.log("connected to the redis");
    }
    catch (error) {
        console.error("error in connecting to redis", error);
    }
};
exports.ConnectToRedis = ConnectToRedis;
const getClient = () => {
    if (!client) {
        throw new Error("Redis client not initialized. Call ConnectToRedis() first.");
    }
    return client;
};
exports.getClient = getClient;
