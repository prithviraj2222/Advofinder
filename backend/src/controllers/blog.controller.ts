import { NextFunction, Request, Response } from "express";
import {
  createBlogSchema,
  getAllBlogsSchema,
  updateBlogSchema,
} from "../validations/blog.validation.js";
import {
  createBlog,
  deleteBlog,
  getAllBlogs,
  getBlog,
  updateBlog,
} from "../services/blog.service.js";

export const createNewBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = createBlogSchema.parse(req.body);

    const result = await createBlog(req.user.id, validatedData);

    return res.status(201).json({
      success: true,
      message: "Blog created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const editBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = updateBlogSchema.parse(req.body);

    const result = await updateBlog(
      req.user.id,
      Number(req.params.id),
      validatedData,
    );

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);

    const result = await deleteBlog(req.user.id, id);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchAllBlogs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = getAllBlogsSchema.parse(req.query);

    const result = await getAllBlogs(validatedData);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const slug = String(req.params.slug);

    const result = await getBlog(slug);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
