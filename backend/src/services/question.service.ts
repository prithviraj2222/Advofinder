import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import client from "../lib/redis.js";
import AppError from "../utils/AppError.js";
type QuestionWhereInput = Prisma.Args<
  typeof prisma.question,
  "findMany"
>["where"];
import {
  CreateQuestionData,
  GetAllQuestionsData,
  UpdateQuestionData,
} from "../validations/question.validation.js";

export const questionsCache = async () => {
  const keys = "questions:*";
  if (keys.length > 0) {
    await client.del(keys);
  }
};

export const questionCache = async () => {
  const keys = "question:*";
  if (keys.length > 0) {
    await client.del(keys);
  }
};

export const createQuestion = async (id: number, data: CreateQuestionData) => {
  const user = await prisma.user.findUnique({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!user) {
    throw new AppError("User profile not found", 404);
  }

  const practiceArea = await prisma.practiceArea.findUnique({
    where: {
      id: data.practiceAreaId,
      deletedAt: null,
    },
  });

  if (!practiceArea) {
    throw new AppError("Practice area not found", 404);
  }

  const question = await prisma.question.create({
    data: {
      userId: id,
      practiceAreaId: practiceArea.id,
      title: data.title,
      description: data.description,
      isAnonymous: data.isAnonymous ?? false,
    },
  });

  await questionsCache();
  await questionCache();

  return question;
};

export const updateQuestion = async (
  userId: number,
  id: number,
  data: UpdateQuestionData,
) => {
  const question = await prisma.question.findUnique({
    where: {
      id,
      userId,
      deletedAt: null,
    },
  });

  if (!question) {
    throw new AppError("Question not found", 404);
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
      deletedAt: null,
    },
  });

  if (!user) {
    throw new AppError("User profile not found", 404);
  }

  const practiceArea = await prisma.practiceArea.findUnique({
    where: {
      id: data.practiceAreaId,
      deletedAt: null,
    },
  });

  if (!practiceArea) {
    throw new AppError("Practice area not found", 404);
  }

  const newQuestion = await prisma.question.update({
    where: {
      id: question.id,
    },
    data: {
      practiceAreaId: data.practiceAreaId,
      title: data.title,
      description: data.description,
      isAnonymous: data.isAnonymous,
    },
  });

  await questionsCache();
  await questionCache();

  return newQuestion;
};

export const deleteQuestion = async (userId: number, id: number) => {
  const question = await prisma.question.findUnique({
    where: {
      id,
      userId,
      deletedAt: null,
    },
  });

  if (!question) {
    throw new AppError("Question not found", 404);
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
      deletedAt: null,
    },
  });

  if (!user) {
    throw new AppError("User profile not found", 404);
  }

  await prisma.question.update({
    where: {
      id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  await questionsCache();
  await questionCache();

  return {
    message: "Question deleted successfully",
  };
};

export const getAllQuestions = async (data: GetAllQuestionsData) => {
  const cacheKey = `questions:${JSON.stringify(data)}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  const page = data.page ?? 1;
  const limit = data.limit ?? 10;

  const skip = (page - 1) * limit;

  const where: QuestionWhereInput = {
    deletedAt: null,
  };

  if (data.search) {
    where.OR = [
      {
        title: {
          contains: data.search,
          mode: "insensitive",
        },
      },
      {
        description: {
          contains: data.search,
          mode: "insensitive",
        },
      },
    ];
  }

  if (data.practiceAreaId) {
    where.practiceAreaId = data.practiceAreaId;
  }

  let orderBy: Prisma.Args<typeof prisma.question, "findMany">["orderBy"] = {
    createdAt: "desc",
  };

  const [questions, total] = await Promise.all([
    prisma.question.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      select: {
        id: true,
        title: true,
        description: true,
        isAnonymous: true,
        createdAt: true,
        practiceArea: {
          select: {
            id: true,
            name: true,
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profileImage: true,
          },
        },
        _count: {
          select: {
            answers: {
              where: {
                deletedAt: null,
              },
            },
          },
        },
      },
    }),

    prisma.question.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const sanitizedQuestions = questions.map((q) => ({
    ...q,
    user: q.isAnonymous ? null : q.user,
  }));

  const response = {
    data: sanitizedQuestions,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };

  await client.set(cacheKey, JSON.stringify(response), "EX", 3600);

  return response;
};

export const getQuestion = async (id: number) => {
  const cacheKey = `question:${id}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  const question = await prisma.question.findUnique({
    where: {
      id,
      deletedAt: null,
    },
    include: {
      practiceArea: {
        select: {
          id: true,
          name: true,
        },
      },
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          profileImage: true,
        },
      },
      answers: {
        where: {
          deletedAt: null,
        },
        select: {
          id: true,
          answer: true,
          createdAt: true,
          lawyer: {
            select: {
              id: true,
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  profileImage: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!question) {
    throw new AppError("Question not found", 404);
  }

  const response = {
    ...question,
    user: question.isAnonymous ? null : question.user,
  };

  await client.set(cacheKey, JSON.stringify(response), "EX", 3600);

  return response;
};
