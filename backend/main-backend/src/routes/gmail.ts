import express, { Router } from "express";
import { isAuthenticated } from "../middleware/auth";
import {
  addWhitelistItem,
  clearWhitelist,
  getWhitelistItems,
  removeWhitelistItem,
  listEmailAnalysis,
  EmailAnalysisById,
} from "../controllers";

const gmailRouter: Router = express.Router();

gmailRouter.get("/whitelist", isAuthenticated, getWhitelistItems);

gmailRouter.post("/whitelist/add", isAuthenticated, addWhitelistItem);

gmailRouter.post("/whitelist/remove", isAuthenticated, removeWhitelistItem);

gmailRouter.post("/whitelist/clear", isAuthenticated, clearWhitelist);
gmailRouter.get("/list-email-anaylisis", isAuthenticated, listEmailAnalysis);

gmailRouter.get("/email-analysis/:id", isAuthenticated, EmailAnalysisById);
export { gmailRouter };
