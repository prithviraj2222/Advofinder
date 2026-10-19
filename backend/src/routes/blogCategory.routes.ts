import { Router } from "express";
import { addBlogCategory, editBlogCategory, fetchAllBlogCategories, removeBlogCategory } from "../controllers/blogCategory.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";

const router = Router();

router.get("/", fetchAllBlogCategories);
router.post("/", authMiddleware, authorize("ADMIN"), addBlogCategory);
router.patch("/:id", authMiddleware, authorize("ADMIN"), editBlogCategory);
router.delete("/:id", authMiddleware, authorize("ADMIN"), removeBlogCategory);

export default router;
