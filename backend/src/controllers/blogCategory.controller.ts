import { NextFunction, Request, Response } from "express";
import { blogCategoryQuerySchema, createBlogCategorySchema, updateBlogCategorySchema } from "../validations/blogCategory.validation.js";
import { createBlogCategory, deleteBlogCategory, getAllBlogCategories, updateBlogCategory } from "../services/blogCategory.service.js";

export const addBlogCategory = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = createBlogCategorySchema.parse(req.body);

    const result = await createBlogCategory(validatedData);

    return res.status(201).json({
      success: true,
      message: "Blog category created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const editBlogCategory = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);

    const validatedData = updateBlogCategorySchema.parse(req.body);

    const result = await updateBlogCategory(id, validatedData);

    return res.status(200).json({
      success: true,
      message: "Blog category updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeBlogCategory = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);

    const result = await deleteBlogCategory(id);

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchAllBlogCategories = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validatedData = blogCategoryQuerySchema.parse(req.query);

    const result = await getAllBlogCategories(validatedData);

    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
