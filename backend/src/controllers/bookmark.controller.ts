import { NextFunction, Request, Response } from "express";
import {
  getBookmarksSchema,
  toggleBookmarkSchema,
} from "../validations/bookmark.validation.js";
import {
  getUserAllBookmarks,
  toggleBookMark,
} from "../services/bookmark.service.js";

export const toggleBookmark = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = toggleBookmarkSchema.parse(req.body);

    const userId = req.user.id;

    const result = await toggleBookMark(userId, validatedData);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const fetUserAllBookmarks = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = getBookmarksSchema.parse(req.query);

    const userId = req.user.id;

    const result = await getUserAllBookmarks(userId, validatedData);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
