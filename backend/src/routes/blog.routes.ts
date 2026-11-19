import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import { createNewBlog, editBlog, fetchAllBlogs, removeBlog, fetchBlog } from "../controllers/blog.controller.js";

const router = Router();

router.get("/", fetchAllBlogs);
router.get("/:slug", fetchBlog);
router.post("/", authMiddleware, authorize("LAWYER"), createNewBlog);
router.patch("/:id", authMiddleware, authorize("LAWYER"), editBlog);
router.delete("/:id", authMiddleware, authorize("LAWYER"), removeBlog);

export default router;
