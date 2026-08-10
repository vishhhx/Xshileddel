"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRouter = void 0;
const express_1 = __importDefault(require("express"));
const controllers_1 = require("../controllers");
const auth_1 = require("../middleware/auth");
const connectRouter = express_1.default.Router();
exports.connectRouter = connectRouter;
connectRouter.get("/google/init-connect", controllers_1.GoogleConnectInit);
connectRouter.get("/google/callback", (req, res, next) => {
    if (req.cookies?.google_oauth_state) {
        return (0, controllers_1.googleOAuthCallback)(req, res, next);
    }
    return (0, auth_1.isAuthenticated)(req, res, () => (0, controllers_1.handleGoogleCallback)(req, res, next));
});
connectRouter.delete("/google/disconnect-google", auth_1.isAuthenticated, controllers_1.disconnectGoogle);
