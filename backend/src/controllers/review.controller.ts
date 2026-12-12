import { NextFunction, Request, Response } from "express";
import {
  createReviewSchema,
  getLawyerReviewsSchema,
  updateReviewSchema,
} from "../validations/review.validation.js";
import {
  createReview,
  deleteReview,
  getLawyerAllReviews,
  updateReview,
} from "../services/review.service.js";

export const createNewReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = createReviewSchema.parse(req.body);

    const userId = req.user.id;

    const result = await createReview(userId, validatedData);

    return res.status(201).json({
      success: true,
      message: "Review created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const editReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = updateReviewSchema.parse(req.body);
    const id = Number(req.params.id);
    const userId = req.user.id;

    const result = await updateReview(id, userId, validatedData);

    return res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const result = await deleteReview(id, userId);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchLawyerAllReviews = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = getLawyerReviewsSchema.parse(req.query);

    const lawyerId = Number(req.params.id);

    const result = await getLawyerAllReviews(lawyerId, validatedData);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
