import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import client from "../lib/redis.js";
import AppError from "../utils/AppError.js";
type BlogCategoryWhereInput = Prisma.Args<
  typeof prisma.blogCategory,
  "findMany"
>["where"];
import {
  BlogCategoryQueryData,
  CreateBlogCategoryData,
  UpdateBlogCategoryData,
} from "../validations/blogCategory.validation.js";

const clearBlogCategoriesCache = async () => {
  const keys = await client.keys("blog-categories:*");
  if (keys.length > 0) {
    await client.del(keys);
  }
};

export const createBlogCategory = async (data: CreateBlogCategoryData) => {
  const oldBlogCategory = await prisma.blogCategory.findUnique({
    where: {
      name: data.name,
    },
  });

  if (oldBlogCategory) {
    if (oldBlogCategory.deletedAt === null) {
      throw new AppError("Blog category already exists", 409);
    }

    return await prisma.blogCategory.update({
      where: {
        id: oldBlogCategory.id,
      },
      data: {
        deletedAt: null,
      },
    });
  }

  const blogCategory = await prisma.blogCategory.create({
    data: {
      name: data.name,
    },
  });

  await clearBlogCategoriesCache();

  return blogCategory;
};

export const updateBlogCategory = async (
  id: number,
  data: UpdateBlogCategoryData,
) => {
  const blogCategory = await prisma.blogCategory.update({
    where: {
      id,
    },
    data: {
      name: data.name,
    },
  });

  await clearBlogCategoriesCache();

  return blogCategory;
};

export const deleteBlogCategory = async (id: number) => {
  await prisma.blogCategory.update({
    where: {
      id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  await clearBlogCategoriesCache();

  return {
    message: "Blog category deleted successfully",
  };
};

export const getAllBlogCategories = async (data: BlogCategoryQueryData) => {
  const cacheKey = `blog-categories:${JSON.stringify(data)}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  const page = data.page ?? 1;
  const limit = data.limit ?? 10;

  const skip = (page - 1) * limit;

  const where: BlogCategoryWhereInput = {
    deletedAt: null,
  };

  if (data.search) {
    where.name = {
      contains: data.search,
      mode: "insensitive",
    };
  }

  let orderBy: Prisma.Args<typeof prisma.blogCategory, "findMany">["orderBy"] =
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

  const [blogCategories, total] = await Promise.all([
    prisma.blogCategory.findMany({
      where,
      skip,
      take: limit,
      orderBy,
    }),

    prisma.blogCategory.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const result = blogCategories;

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
