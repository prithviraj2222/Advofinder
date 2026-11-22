import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import { createNewQuestion, editQuestion, fetchAllQuestion, fetchQuestion, removeQuestion } from "../controllers/question.controller.js";

const router = Router();

router.get("/", fetchAllQuestion);
router.get("/:id", fetchQuestion);
router.post("/", authMiddleware, authorize("USER"), createNewQuestion);
router.patch("/:id", authMiddleware, authorize("USER"), editQuestion);
router.delete("/:id", authMiddleware, authorize("USER"), removeQuestion);

export default router;