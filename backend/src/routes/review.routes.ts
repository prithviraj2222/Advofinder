import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import { createNewReview, editReview, fetchLawyerAllReviews, removeReview } from "../controllers/review.controller.js";

const router = Router();

router.get("/lawyer/:id", fetchLawyerAllReviews);
router.post("/", authMiddleware, authorize("USER"), createNewReview);
router.patch("/:id", authMiddleware, authorize("USER"), editReview);
router.delete("/:id", authMiddleware, authorize("USER"), removeReview);

export default router;