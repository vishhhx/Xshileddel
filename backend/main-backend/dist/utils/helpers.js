"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCookieValueSocket = exports.corsConfig = void 0;
const allowedOrigins = [
    "http://localhost:5173",
];
const corsConfig = {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
};
exports.corsConfig = corsConfig;
const getCookieValueSocket = (cookies, cookieName) => {
    const match = cookies.match(new RegExp("(^| )" + cookieName + "=([^;]+)"));
    if (match)
        return match[2];
    return null;
};
exports.getCookieValueSocket = getCookieValueSocket;
