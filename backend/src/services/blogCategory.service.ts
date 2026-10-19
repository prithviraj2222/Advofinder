import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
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

  return {
    message: "Blog category deleted successfully",
  };
};

export const getAllBlogCategories = async (data: BlogCategoryQueryData) => {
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

  return {
    data: result,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};
