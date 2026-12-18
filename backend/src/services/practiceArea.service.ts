import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import client from "../lib/redis.js";
type PracticeAreaWhereInput = Prisma.Args<
  typeof prisma.practiceArea,
  "findMany"
>["where"];
import AppError from "../utils/AppError.js";
import {
  CreatePracticeAreaData,
  PracticeAreaQueryData,
  UpdatePracticeAreaData,
} from "../validations/practiceArea.validation.js";

const clearPracticeAreaCache = async () => {
  const keys = await client.keys("practice-areas:*");
  if (keys.length > 0) {
    await client.del(keys);
  }
};

export const createPracticeArea = async (data: CreatePracticeAreaData) => {
  const oldPracticeArea = await prisma.practiceArea.findUnique({
    where: {
      name: data.name,
      deletedAt: null,
    },
  });

  if (oldPracticeArea) {
    if (oldPracticeArea.deletedAt === null) {
      throw new AppError("Practice area already exists", 409);
    }

    return await prisma.practiceArea.update({
      where: {
        id: oldPracticeArea.id,
      },
      data: {
        deletedAt: null,
      },
    });
  }

  const practiceArea = await prisma.practiceArea.create({
    data: {
      name: data.name,
    },
  });

  await clearPracticeAreaCache();

  return practiceArea;
};

export const updatePracticeArea = async (
  id: number,
  data: UpdatePracticeAreaData,
) => {
  const practiceArea = await prisma.practiceArea.update({
    where: {
      id,
    },
    data: {
      name: data.name,
    },
  });

  await clearPracticeAreaCache();

  return practiceArea;
};

export const deletePracticeArea = async (id: number) => {
  await prisma.practiceArea.update({
    where: {
      id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  await clearPracticeAreaCache();

  return {
    message: "Practice Area deleted successfully",
  };
};

export const getAllPracticeAreas = async (data: PracticeAreaQueryData) => {
  const cacheKey = `practice-areas:${JSON.stringify(data)}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  const page = data.page ?? 1;
  const limit = data.limit ?? 10;

  const skip = (page - 1) * limit;

  const where: PracticeAreaWhereInput = {
    deletedAt: null,
  };

  if (data.search) {
    where.name = {
      contains: data.search,
      mode: "insensitive",
    };
  }

  let orderBy: Prisma.Args<typeof prisma.practiceArea, "findMany">["orderBy"] =
    {
      createdAt: "desc",
    };

  if (data.sortBy === "name") {
    orderBy = {
      name: data.sortOrder ?? "asc",
    };
  }

  if (data.sortBy === "createdAt") {
    orderBy = {
      createdAt: data.sortOrder ?? "desc",
    };
  }

  const [practiceAreas, total] = await Promise.all([
    prisma.practiceArea.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),

    prisma.practiceArea.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const result = practiceAreas;

  const response = {
    data: result,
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
