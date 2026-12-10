import { NextFunction, Request, Response } from "express";
import {
  createAnswerSchema,
  updateAnswerSchema,
} from "../validations/answer.validation.js";
import { createAnswer, deleteAnswer, updateAnswer } from "../services/answer.service.js";

export const createNewAnswer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = createAnswerSchema.parse(req.body);

    const userId = req.user.id;

    const result = await createAnswer(userId, validatedData);

    return res.status(201).json({
      success: true,
      message: "Answer created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const editAnswer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = updateAnswerSchema.parse(req.body);
    const userId = req.user.id;
    const id = Number(req.params.id);

    const result = await updateAnswer(id, userId, validatedData);

    return res.status(200).json({
      success: true,
      message: "Answer updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeAnswer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user.id;
    const id = Number(req.params.id);

    const result = await deleteAnswer(id, userId);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};
