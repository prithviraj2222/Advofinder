import { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import client from "../lib/redis.js";
type LawyerWhereInput = Prisma.Args<typeof prisma.lawyer, "findMany">["where"];
import AppError from "../utils/AppError.js";
import {
  LawyerQueryData,
  UpdateLawyerData,
  VerifyLawyerData,
} from "../validations/lawyer.validation.js";
import { createNotification } from "./notification.service.js";

export const lawyersCache = async () => {
  const keys = await client.keys("lawyers:*");

  if (keys.length > 0) {
    await client.del(keys);
  }
};

export const lawyerCache = async () => {
  const keys = await client.keys("lawyer:*");

  if (keys.length > 0) {
    await client.del(keys);
  }
};

export const getLawyerDetails = async (id: number) => {
  const cacheKey = `lawyer:${id})}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  let lawyer = await prisma.lawyer.findUnique({
    where: {
      userId: id,
    },
    include: {
      user: true,
      practiceAreas: {
        include: {
          practiceArea: true,
        },
      },
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const { password, ...user } = lawyer.user;

  const response = {
    ...lawyer,
    user,
  };

  await client.set(cacheKey, JSON.stringify(response), "EX", 600);

  return response;
};

export const updateLawyerDetails = async (
  id: number,
  data: UpdateLawyerData,
) => {
  const { firstName, lastName, phoneNumber, practiceAreaIds, ...lawyerData } =
    data;

  const updatedLawyer = await prisma.$transaction(async (tx) => {
    const lawyer = await tx.lawyer.update({
      where: {
        userId: id,
      },
      data: lawyerData,
    });

    const userData = await tx.user.update({
      where: {
        id,
      },
      data: {
        firstName,
        lastName,
        phoneNumber,
      },
    });

    if (practiceAreaIds !== undefined) {
      const uniquePracticeAreaIds = [...new Set(practiceAreaIds)];

      const practiceAreas = await tx.practiceArea.findMany({
        where: {
          id: {
            in: uniquePracticeAreaIds,
          },
          deletedAt: null,
        },
        select: {
          id: true,
        },
      });

      if (practiceAreas.length !== uniquePracticeAreaIds.length) {
        throw new AppError("One or more practice areas are invalid", 400);
      }

      await tx.lawyerPracticeArea.deleteMany({
        where: {
          lawyerId: lawyer.id,
        },
      });

      if (uniquePracticeAreaIds.length > 0) {
        await tx.lawyerPracticeArea.createMany({
          data: uniquePracticeAreaIds.map((practiceAreaId) => ({
            lawyerId: lawyer.id,
            practiceAreaId,
          })),
        });
      }
    }

    const { password, ...user } = userData;

    await lawyersCache();
    await lawyerCache();

    return {
      lawyer,
      user,
    };
  });

  return updatedLawyer;
};

export const getLawyerData = async (id: number) => {
  const cacheKey = `lawyer:${id}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  const lawyer = await prisma.lawyer.findUnique({
    where: {
      id: id,
    },
    include: {
      user: true,
      practiceAreas: {
        include: {
          practiceArea: true,
        },
      },
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const { password, ...user } = lawyer.user;

  const response = {
    ...lawyer,
    user,
  };

  await client.set(cacheKey, JSON.stringify(response), "EX", 600);

  return response;
};

export const getAllLawyersDetails = async (data: LawyerQueryData) => {
  const cacheKey = `lawyers:${JSON.stringify(data)}`;

  const cacheValue = await client.get(cacheKey);

  if (cacheValue) return JSON.parse(cacheValue);

  const page = data.page ?? 1;
  const limit = data.limit ?? 10;

  const skip = (page - 1) * limit;

  const where: LawyerWhereInput = {
    deletedAt: null,
    user: {
      deletedAt: null,
      isActive: true,
      emailVerified: true,
    },
  };

  if (data.search) {
    where.OR = [
      {
        user: {
          firstName: {
            contains: data.search,
            mode: "insensitive",
          },
        },
      },
      {
        user: {
          lastName: {
            contains: data.search,
            mode: "insensitive",
          },
        },
      },
      {
        city: {
          contains: data.search,
          mode: "insensitive",
        },
      },
      {
        state: {
          contains: data.search,
          mode: "insensitive",
        },
      },
    ];
  }

  if (data.city) {
    where.city = {
      equals: data.city,
      mode: "insensitive",
    };
  }

  if (data.state) {
    where.state = {
      equals: data.state,
      mode: "insensitive",
    };
  }

  if (data.practiceAreaId !== undefined) {
    where.practiceAreas = {
      some: {
        practiceAreaId: data.practiceAreaId,
      },
    };
  }

  if (data.experience !== undefined) {
    where.experience = {
      gte: data.experience,
    };
  }

  if (data.consultationFee !== undefined) {
    where.consultationFee = {
      lte: data.consultationFee,
    };
  }

  if (data.rating !== undefined) {
    where.averageRating = {
      gte: data.rating,
    };
  }

  let orderBy: Prisma.Args<typeof prisma.lawyer, "findMany">["orderBy"] = {
    createdAt: "desc",
  };

  if (data.sortBy === "experience") {
    orderBy = {
      experience: data.sortOrder ?? "desc",
    };
  }

  if (data.sortBy === "consultationFee") {
    orderBy = {
      consultationFee: data.sortOrder ?? "asc",
    };
  }

  if (data.sortBy === "rating") {
    orderBy = {
      averageRating: data.sortOrder ?? "desc",
    };
  }

  const [lawyers, total] = await Promise.all([
    prisma.lawyer.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        user: true,
        practiceAreas: {
          include: {
            practiceArea: true,
          },
        },
      },
    }),

    prisma.lawyer.count({
      where,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const result = lawyers.map((lawyer) => {
    const { password, ...user } = lawyer.user;

    return {
      ...lawyer,
      user,
    };
  });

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

export const verifyLawyer = async (id: number, data: VerifyLawyerData) => {
  const lawyer = await prisma.lawyer.findUnique({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!lawyer) {
    throw new AppError("Lawyer profile not found", 404);
  }

  const updatedLawyer = await prisma.lawyer.update({
    where: {
      id,
    },
    data: {
      isVerified: data.isVerified,
    },
  });

  await createNotification(
    lawyer.userId,
    data.isVerified ? "Profile Verified" : "Profile Unverified",
    data.isVerified
      ? "Your advocate profile has been verified by admin."
      : "Your advocate profile verification has been revoked by admin.",
  );

  await lawyersCache();
  await lawyerCache();

  return updatedLawyer;
};
