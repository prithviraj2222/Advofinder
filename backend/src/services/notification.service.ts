import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import AppError from "../utils/AppError.js";
type NotificationWhereInput = Prisma.Args<
  typeof prisma.notification,
  "findMany"
>["where"];
import { GetNotificationsData } from "../validations/notification.validation.js";

export const createNotification = async (
  userId: number,
  title: string,
  message: string,
) => {
  const notification = await prisma.notification.create({
    data: {
      userId,
      title,
      message,
    },
  });

  return notification;
};

export const getUserNotifications = async (
  userId: number,
  data: GetNotificationsData,
) => {
  const page = data.page ?? 1;
  const limit = data.limit ?? 10;
  const skip = (page - 1) * limit;

  const where: NotificationWhereInput = {
    userId,
  };

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),

    prisma.notification.count({
      where,
    }),

    prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const markNotificationRead = async (id: number, userId: number) => {
  const notification = await prisma.notification.findUnique({
    where: {
      id,
      userId,
    },
  });

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  if (!notification.isRead) {
    const updatedNotification = await prisma.notification.update({
      where: {
        id: notification.id,
      },
      data: {
        isRead: true,
      },
    });

    return updatedNotification;
  }

  return notification;
};


export const markAllNotificationsRead = async (userId: number) => {
    await prisma.notification.updateMany({
        where: {
            userId,
            isRead: false
        },
        data: {
            isRead: true
        }
    });

    return {
        message: "All notifications marked as read"
    }
}