import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import AppError from "../utils/AppError.js";
type BlogWhereInput = Prisma.Args<typeof prisma.blog, "findMany">["where"];
import type {
  CreateBlogData,
  GetAllBlogsData,
  UpdateBlogData,
} from "../validations/blog.validation.js";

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

  return {
    message: "Blog deleted successfully",
  };
};

export const getAllBlogs = async (data: GetAllBlogsData) => {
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
                firstName:true,
                lastName: true,
              }
            }
          },
        },
      },
    }),

    prisma.blog.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: blogs,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};


export const getBlog = async (slug: string) => {
  const blog = await prisma.blog.findUnique({
    where: {
      slug,
      deletedAt: null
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
              }
            }
          },
        },
    }
  });

  if(!blog){
      throw new AppError("Blog not found", 404);
  }

  return blog;
}