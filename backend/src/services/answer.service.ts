import prisma from "../lib/prisma.js";
import AppError from "../utils/AppError.js";
import {
  CreateAnswerData,
  UpdateAnswerData,
} from "../validations/answer.validation.js";
import { createNotification } from "./notification.service.js";
import { questionCache, questionsCache } from "./question.service.js";

export const createAnswer = async (userId: number, data: CreateAnswerData) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: {
      userId,
      deletedAt: null,
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const question = await prisma.question.findUnique({
    where: {
      id: data.questionId,
      deletedAt: null,
    },
  });

  if (!question) {
    throw new AppError("Question not found", 404);
  }

  const answer = await prisma.answer.findFirst({
    where: {
      questionId: data.questionId,
      lawyerId: lawyer.id,
    },
  });

  if (answer) {
    if (answer.deletedAt === null) {
      throw new AppError("You have already answered this question", 409);
    } else {
      const newAnswer = await prisma.answer.update({
        where: {
          id: answer.id,
        },
        data: {
          answer: data.answer,
          deletedAt: null,
        },
      });

      await createNotification(
        question.userId,
        "New Answer",
        "A lawyer has answered your question.",
      );

      return newAnswer;
    }
  }

  const newAnswer = await prisma.answer.create({
    data: {
      questionId: data.questionId,
      lawyerId: lawyer.id,
      answer: data.answer,
    },
  });

  await createNotification(
    question.userId,
    "New Answer",
    "A lawyer has answered your question.",
  );

  await questionCache();
  await questionsCache();

  return newAnswer;
};

export const updateAnswer = async (
  id: number,
  userId: number,
  data: UpdateAnswerData,
) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: {
      userId,
      deletedAt: null,
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const answer = await prisma.answer.findUnique({
    where: {
      id,
      lawyerId: lawyer.id,
      deletedAt: null,
    },
  });

  if (!answer) {
    throw new AppError("Answer not found", 404);
  }

  const updatedAnswer = await prisma.answer.update({
    where: {
      id,
    },
    data: {
      answer: data.answer,
    },
  });

  await questionCache();

  return updatedAnswer;
};

export const deleteAnswer = async (id: number, userId: number) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: {
      userId,
      deletedAt: null,
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const answer = await prisma.answer.findUnique({
    where: {
      id,
      lawyerId: lawyer.id,
      deletedAt: null,
    },
  });

  if (!answer) {
    throw new AppError("Answer not found", 404);
  }

  await prisma.answer.update({
    where: {
      id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  await questionCache();
  await questionsCache();

  return {
    message: "Answer deleted successfully",
  };
};
