import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import client from "../lib/redis.js";
import AppError from "../utils/AppError.js";
type BlogWhereInput = Prisma.Args<typeof prisma.blog, "findMany">["where"];
import type {
  CreateBlogData,
  GetAllBlogsData,
  UpdateBlogData,
} from "../validations/blog.validation.js";

const clearBlogsCache = async () => {
  const keys = "blogs:*";
  if (keys.length > 0) {
    await client.del(keys);
  }
};

const clearBlogCache = async () => {
  const keys = "blog:*";
  if (keys.length > 0) {
    await client.del(keys);
  }
};

export const createBlog = async (userId: number, data: CreateBlogData) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: {
      userId,
      deletedAt: null,
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const category = await prisma.blogCategory.findFirst({
    where: {
      id: data.categoryId,
      deletedAt: null,
    },
  });

  if (!category) {
    throw new AppError("Blog category not found", 404);
  }

  const baseSlug =
    data.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "blog";

  let slug = baseSlug;
  let count = 1;

  while (
    await prisma.blog.findUnique({
      where: { slug },
    })
  ) {
    slug = `${baseSlug}-${count}`;
    count++;
  }

  const blog = await prisma.blog.create({
    data: {
      lawyerId: lawyer.id,
      categoryId: category.id,
      title: data.title,
      slug,
      thumbnail: data.thumbnail || null,
      content: data.content,
      publishedAt: data.publishedAt ?? new Date(),
    },
  });

  await clearBlogsCache();
  await clearBlogCache();

  return blog;
};

export const updateBlog = async (
  userId: number,
  id: number,
  data: UpdateBlogData,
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

  const existingBlog = await prisma.blog.findFirst({
    where: {
      id,
      lawyerId: lawyer.id,
      deletedAt: null,
    },
  });

  if (!existingBlog) {
    throw new AppError("Blog not found", 404);
  }

  const category = await prisma.blogCategory.findFirst({
    where: {
      id: data.categoryId,
      deletedAt: null,
    },
  });

  if (!category) {
    throw new AppError("Blog category not found", 404);
  }

  const baseSlug =
    data.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "blog";

  let slug = baseSlug;
  let count = 1;

  while (
    await prisma.blog.findFirst({
      where: { slug, id: { not: id } },
    })
  ) {
    slug = `${baseSlug}-${count}`;
    count++;
  }

  const blog = await prisma.blog.update({
    where: {
      id,
    },
    data: {
      categoryId: category.id,
      title: data.title,
      slug,
      thumbnail: data.thumbnail ?? existingBlog.thumbnail,
      content: data.content,
      publishedAt: data.publishedAt,
    },
  });

  await clearBlogsCache();
  await clearBlogCache();

  return blog;
};

export const deleteBlog = async (userId: number, id: number) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: {
      userId,
      deletedAt: null,
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const existingBlog = await prisma.blog.findFirst({
    where: {
      id,
      lawyerId: lawyer.id,
      deletedAt: null,
    },
  });

  if (!existingBlog) {
    throw new AppError("Blog not found", 404);
  }

  await prisma.blog.update({
    where: {
      id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  await clearBlogsCache();
  await clearBlogCache();

  return {
    message: "Blog deleted successfully",
  };
};

export const getAllBlogs = async (data: GetAllBlogsData) => {
  const cacheKey = `blogs:${JSON.stringify(data)}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  const page = data.page ?? 1;
  const limit = data.limit ?? 10;

  const skip = (page - 1) * limit;

  const where: BlogWhereInput = {
    deletedAt: null,
  };

  if (data.search) {
    where.title = {
      contains: data.search,
      mode: "insensitive",
    };
  }

  if (data.categoryId) {
    where.categoryId = data.categoryId;
  }

  const orderBy: Prisma.Args<typeof prisma.blog, "findMany">["orderBy"] = [
    {
      publishedAt: "desc",
    },
    {
      createdAt: "desc",
    },
  ];

  const [blogs, total] = await Promise.all([
    prisma.blog.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      select: {
        id: true,
        title: true,
        slug: true,
        thumbnail: true,
        publishedAt: true,

        category: {
          select: {
            id: true,
            name: true,
          },
        },
        lawyer: {
          select: {
            id: true,
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    }),

    prisma.blog.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const response = {
    data: blogs,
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

export const getBlog = async (slug: string) => {
  const cacheKey = `blog:${slug}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  const blog = await prisma.blog.findUnique({
    where: {
      slug,
      deletedAt: null,
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      lawyer: {
        select: {
          id: true,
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
  });

  if (!blog) {
    throw new AppError("Blog not found", 404);
  }

  await client.set(cacheKey, JSON.stringify(blog), "EX", 3600);

  return blog;
};
