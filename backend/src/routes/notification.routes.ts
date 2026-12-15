import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { fetchUserNotifications, markAllNotificationAsRead, markNotificationAsRead } from "../controllers/notification.controller.js";

const router = Router();

router.get("/", authMiddleware, fetchUserNotifications);
router.patch("/:id/read", authMiddleware, markNotificationAsRead);
router.patch("/read-all", authMiddleware, markAllNotificationAsRead);

export default router;