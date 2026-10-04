import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import {
  createNewPracticeArea,
  editPracticeArea,
  fetchAllPracticeArea,
  removePracticeArea,
} from "../controllers/practiceArea.controller.js";
import authorize from "../middleware/role.middleware.js";

const router = Router();

router.get("/", fetchAllPracticeArea);
router.post("/", authMiddleware, authorize("ADMIN"), createNewPracticeArea);
router.patch("/:id", authMiddleware, authorize("ADMIN"), editPracticeArea);
router.delete("/:id", authMiddleware, authorize("ADMIN"), removePracticeArea);

export default router;
