import { NextFunction, Request, Response } from "express";
import {
  createQuestionSchema,
  getAllQuestionsSchema,
  updateQuestionSchema,
} from "../validations/question.validation.js";
import {
  createQuestion,
  deleteQuestion,
  getAllQuestions,
  getQuestion,
  updateQuestion,
} from "../services/question.service.js";

export const createNewQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = createQuestionSchema.parse(req.body);

    const result = await createQuestion(req.user.id, validatedData);

    return res.status(201).json({
      success: true,
      message: "Question created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const editQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);

    const validatedData = updateQuestionSchema.parse(req.body);

    const result = await updateQuestion(req.user.id, id, validatedData);

    return res.status(200).json({
      success: true,
      message: "Question updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);

    const result = await deleteQuestion(req.user.id, id);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchAllQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = getAllQuestionsSchema.parse(req.query);

    const result = await getAllQuestions(validatedData);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id)

    const result = await getQuestion(id)

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
