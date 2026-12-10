import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import { createNewAnswer, editAnswer, removeAnswer } from "../controllers/answer.controller.js";

const router = Router();

router.post("/", authMiddleware, authorize("LAWYER"), createNewAnswer);
router.patch("/:id", authMiddleware, authorize("LAWYER"), editAnswer);
router.delete("/:id", authMiddleware, authorize("LAWYER"), removeAnswer);

export default router;