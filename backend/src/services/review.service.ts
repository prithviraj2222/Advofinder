import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import AppError from "../utils/AppError.js";
type ReviewWhereInput = Prisma.Args<typeof prisma.review, "findMany">["where"];
import {
  CreateReviewData,
  GetLawyerReviewsData,
  UpdateReviewData,
} from "../validations/review.validation.js";
import { createNotification } from "./notification.service.js";

const updateLawyerRating = async (lawyerId: number) => {
  const stats = await prisma.review.aggregate({
    where: {
      lawyerId,
      deletedAt: null,
    },
    _avg: {
      rating: true,
    },
    _count: {
      id: true,
    },
  });

  await prisma.lawyer.update({
    where: {
      id: lawyerId,
      deletedAt: null,
    },
    data: {
      averageRating: stats._avg.rating ?? 0,
      totalReviews: stats._count.id,
    },
  });
};

export const createReview = async (userId: number, data: CreateReviewData) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: {
      id: data.lawyerId,
      deletedAt: null,
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const review = await prisma.review.findFirst({
    where: {
      userId,
      lawyerId: data.lawyerId,
    },
  });

  if (review) {
    if (review.deletedAt === null) {
      throw new AppError("You have already reviewed this lawyer", 409);
    } else {
      const newReview = await prisma.review.update({
        where: {
          id: review.id,
        },
        data: {
          rating: data.rating,
          review: data.review ?? null,
          deletedAt: null,
        },
      });

      await Promise.all([
        updateLawyerRating(data.lawyerId),
        createNotification(
          lawyer.userId,
          "New Review",
          "You received a new review on your profile.",
        ),
      ]);
      return newReview;
    }
  } else {
    const newReview = await prisma.review.create({
      data: {
        userId,
        lawyerId: data.lawyerId,
        rating: data.rating,
        review: data.review ?? null,
      },
    });

    await Promise.all([
      updateLawyerRating(data.lawyerId),
      createNotification(
        lawyer.userId,
        "New Review",
        "You received a new review on your profile.",
      ),
    ]);
    return newReview;
  }
};

export const updateReview = async (
  id: number,
  userId: number,
  data: UpdateReviewData,
) => {
  const review = await prisma.review.findUnique({
    where: {
      id,
      userId,
      deletedAt: null,
    },
  });

  if (!review) {
    throw new AppError("Review not found", 404);
  }

  const newReview = await prisma.review.update({
    where: {
      id,
    },
    data: {
      rating: data.rating,
      review: data.review ?? null,
    },
  });

  await updateLawyerRating(newReview.lawyerId);

  return newReview;
};

export const deleteReview = async (id: number, userId: number) => {
  const review = await prisma.review.findUnique({
    where: {
      id,
      userId,
      deletedAt: null,
    },
  });

  if (!review) {
    throw new AppError("Review not found", 404);
  }

  await prisma.review.update({
    where: {
      id,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  await updateLawyerRating(review.lawyerId);

  return {
    message: "Review deleted successfully",
  };
};

export const getLawyerAllReviews = async (
  lawyerId: number,
  data: GetLawyerReviewsData,
) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: {
      id: lawyerId,
      deletedAt: null,
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const page = data.page ?? 1;
  const limit = data.limit ?? 10;

  const skip = (page - 1) * limit;

  const where: ReviewWhereInput = {
    lawyerId,
    deletedAt: null,
  };

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        rating: true,
        review: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profileImage: true,
          },
        },
      },
    }),
    prisma.review.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: reviews,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};
