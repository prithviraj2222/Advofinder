import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import AppError from "../utils/AppError.js";
type BookmarkWhereInput = Prisma.Args<
  typeof prisma.bookmark,
  "findMany"
>["where"];
import {
  GetBookmarksData,
  ToggleBookmarkData,
} from "../validations/bookmark.validation.js";

export const toggleBookMark = async (
  userId: number,
  data: ToggleBookmarkData,
) => {
  if (data.blogId) {
    const blog = await prisma.blog.findUnique({
      where: {
        id: data.blogId,
        deletedAt: null,
      },
    });

    if (!blog) {
      throw new AppError("Blog not found", 404);
    }

    const bookmark = await prisma.bookmark.findFirst({
      where: {
        userId,
        blogId: data.blogId,
      },
    });

    if (bookmark) {
      await prisma.bookmark.delete({
        where: {
          id: bookmark.id,
        },
      });

      return {
        bookmarked: false,
        message: "Bookmark removed",
      };
    } else {
      const newBookmark = await prisma.bookmark.create({
        data: {
          userId,
          blogId: data.blogId,
        },
      });
      return {
        bookmarked: true,
        message: "Bookmark added",
        data: newBookmark,
      };
    }
  } else if (data.lawyerId) {
    const lawyer = await prisma.lawyer.findUnique({
      where: {
        id: data.lawyerId,
        deletedAt: null,
      },
    });

    if (!lawyer) {
      throw new AppError("Lawyer not found", 404);
    }

    const bookmark = await prisma.bookmark.findFirst({
      where: {
        userId,
        lawyerId: data.lawyerId,
      },
    });

    if (bookmark) {
      await prisma.bookmark.delete({
        where: {
          id: bookmark.id,
        },
      });

      return {
        bookmarked: false,
        message: "Bookmark removed",
      };
    } else {
      const newBookmark = await prisma.bookmark.create({
        data: {
          userId,
          lawyerId: data.lawyerId,
        },
      });
      return {
        bookmarked: true,
        message: "Bookmark added",
        data: newBookmark,
      };
    }
  } else if (data.questionId) {
    const question = await prisma.question.findUnique({
      where: {
        id: data.questionId,
        deletedAt: null,
      },
    });

    if (!question) {
      throw new AppError("Question not found", 404);
    }

    const bookmark = await prisma.bookmark.findFirst({
      where: {
        userId,
        questionId: data.questionId,
      },
    });

    if (bookmark) {
      await prisma.bookmark.delete({
        where: {
          id: bookmark.id,
        },
      });

      return {
        bookmarked: false,
        message: "Bookmark removed",
      };
    } else {
      const newBookmark = await prisma.bookmark.create({
        data: {
          userId,
          questionId: data.questionId,
        },
      });
      return {
        bookmarked: true,
        message: "Bookmark added",
        data: newBookmark,
      };
    }
  } else {
    throw new AppError("Invalid request", 400);
  }
};

export const getUserAllBookmarks = async (
  userId: number,
  data: GetBookmarksData,
) => {
  const page = data.page ?? 1;
  const limit = data.limit ?? 10;
  const skip = (page - 1) * limit;

  const where: BookmarkWhereInput = {
    userId,
  };

  if (data.type === "blog") {
    where.blogId = { not: null };
    where.blog = { deletedAt: null };
  } else if (data.type === "question") {
    where.questionId = { not: null };
    where.question = { deletedAt: null };
  } else if (data.type === "lawyer") {
    where.lawyerId = { not: null };
    where.lawyer = { deletedAt: null };
  }

  const [bookmarks, total] = await Promise.all([
    prisma.bookmark.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        createdAt: true,
        blog: {
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnail: true,
            publishedAt: true,
          },
        },
        question: {
          select: {
            id: true,
            title: true,
            createdAt: true,
          },
        },
        lawyer: {
          select: {
            id: true,
            city: true,
            state: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
                profileImage: true,
              },
            },
          },
        },
      },
    }),

    prisma.bookmark.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: bookmarks,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};
