import { NextFunction, Request, Response } from "express";
import { getNotificationsSchema } from "../validations/notification.validation.js";
import {
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service.js";

export const fetchUserNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = getNotificationsSchema.parse(req.query);

    const userId = req.user.id;

    const result = await getUserNotifications(userId, validatedData);

    return res.status(200).json({
      success: true,
      data: result.data,
      unreadCount: result.unreadCount,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const result = await markNotificationRead(id, userId);

    return res.status(200).json({
      success: true,
      message: "Notification marked as read successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user.id;

    const result = await markAllNotificationsRead(userId);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};
