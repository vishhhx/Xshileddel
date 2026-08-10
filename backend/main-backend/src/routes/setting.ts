import express, { Router } from "express";
import { isAuthenticated } from "../middleware/auth";
import { updateSpamAction } from "../controllers/setting";

const settingRouter: Router = express.Router();
settingRouter.post("/gmail/update", isAuthenticated, updateSpamAction);
export { settingRouter };
