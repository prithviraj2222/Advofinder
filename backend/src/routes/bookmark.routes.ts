import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import { fetUserAllBookmarks, toggleBookmark } from "../controllers/bookmark.controller.js";

const router = Router();

router.get("/", authMiddleware, authorize("USER"), fetUserAllBookmarks);
router.post("/", authMiddleware, authorize("USER"), toggleBookmark);

export default router;