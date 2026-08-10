import express, { Router } from "express";
import { verifyurl } from "../controllers/test1";
import {
  RealproductTest,
  saveLinkAnalysis,
  listUserLinkAnalyses,
} from "../controllers/link";
import { isAuthenticated } from "../middleware/auth";

const linkRouter: Router = express.Router();

linkRouter.post("/simple-analyser", RealproductTest);
linkRouter.post("/save", isAuthenticated, saveLinkAnalysis);
linkRouter.get("/all", isAuthenticated, listUserLinkAnalyses);
export { linkRouter };
