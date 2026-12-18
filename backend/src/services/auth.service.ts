import {
  AdvocateData,
  ForgotPassData,
  LoginData,
  RefreshTokenData,
  RegisterData,
  ResetPassData,
} from "../validations/auth.validation.js";
import prisma from "../lib/prisma.js";
import AppError from "../utils/AppError.js";
import bcrypt from "bcrypt";
import { createHash } from "crypto";
import { storeOtp } from "./otp.service.js";
import jwt from "jsonwebtoken";
import { lawyerCache, lawyersCache } from "./lawyer.service.js";

export const sendRegistrationOtp = async (email: string) => {
  const oldUser = await prisma.user.findUnique({
    where: {
      email: email,
    },
  });

  if (oldUser) {
    throw new AppError("Email already registered", 409);
  }

  await storeOtp(email);

  return {
    message: "OTP sent successfully",
  };
};

export const registerUser = async (data: RegisterData) => {
  const otpRecord = await prisma.otp.findFirst({
    where: {
      email: data.email,
    },
  });

  if (!otpRecord?.verified) {
    throw new AppError("Email not verified", 400);
  }

  const hashed = await bcrypt.hash(data.password, 10);

  const newUser = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: hashed,
      phoneNumber: data.phoneNumber,
    },
  });

  await prisma.otp.deleteMany({
    where: {
      email: data.email,
    },
  });

  const { password, ...user } = newUser;

  return user;
};

export const registerAdvocate = async (data: AdvocateData) => {
  const otpRecord = await prisma.otp.findFirst({
    where: {
      email: data.email,
    },
  });

  if (!otpRecord?.verified) {
    throw new AppError("Email not verified", 400);
  }

  const hashed = await bcrypt.hash(data.password, 10);

  const newLawyer = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: hashed,
        phoneNumber: data.phoneNumber,
        role: "LAWYER",
      },
    });

    const newLawyer = await tx.lawyer.create({
      data: {
        userId: newUser.id,
        barCouncilNumber: data.barCouncilNumber,
        city: data.city,
        state: data.state,
        country: data.country,
        pincode: data.pincode,
      },
    });

    if (data.practiceAreaIds?.length) {
      const uniquePracticeAreaIds = [...new Set(data.practiceAreaIds)];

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

      await tx.lawyerPracticeArea.createMany({
        data: uniquePracticeAreaIds.map((practiceAreaId) => ({
          lawyerId: newLawyer.id,
          practiceAreaId,
        })),
      });
    }

    await tx.otp.deleteMany({
      where: {
        email: data.email,
      },
    });

    const { password, ...user } = newUser;

    await lawyersCache();
    await lawyerCache();

    return {
      user,
      lawyer: newLawyer,
    };
  });

  return newLawyer;
};

export const loginUser = async (data: LoginData) => {
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPassValid = await bcrypt.compare(data.password, user.password);

  if (!isPassValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_ACCESS_SECRET!,
    { expiresIn: "1d" },
  );

  const refToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_REFRESH_SECRET!,
    {
      expiresIn: "7d",
    },
  );

  const refreshTokenExpiresAt = new Date();
  refreshTokenExpiresAt.setDate(refreshTokenExpiresAt.getDate() + 7);

  const hashToken = createHash("sha256").update(refToken).digest("hex");

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: hashToken,
      expiresAt: refreshTokenExpiresAt,
    },
  });

  const { password, ...safeUser } = user;

  return {
    token,
    refToken,
    user: safeUser,
  };
};

export const refreshAccessToken = async (data: RefreshTokenData) => {
  const { id, role } = jwt.verify(
    data.refreshToken,
    process.env.JWT_REFRESH_SECRET!,
  ) as { id: number; role: string };

  const hashedRefreshToken = createHash("sha256")
    .update(data.refreshToken)
    .digest("hex");

  const refToken = await prisma.refreshToken.findFirst({
    where: {
      userId: id,
      token: hashedRefreshToken,
    },
  });

  if (!refToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  if (new Date() > refToken.expiresAt) {
    throw new AppError("Refresh token expired", 401);
  }

  const token = jwt.sign(
    { id: id, role: role },
    process.env.JWT_ACCESS_SECRET!,
    { expiresIn: "1d" },
  );

  await prisma.refreshToken.delete({
    where: {
      id: refToken.id,
    },
  });

  const newRefToken = jwt.sign(
    { id: id, role: role },
    process.env.JWT_REFRESH_SECRET!,
    {
      expiresIn: "7d",
    },
  );

  const refreshTokenExpiresAt = new Date();
  refreshTokenExpiresAt.setDate(refreshTokenExpiresAt.getDate() + 7);

  const hashToken = createHash("sha256").update(newRefToken).digest("hex");

  await prisma.refreshToken.create({
    data: {
      userId: id,
      token: hashToken,
      expiresAt: refreshTokenExpiresAt,
    },
  });

  return {
    token,
    newRefToken,
  };
};

export const logOutUser = async (refreshToken: string) => {
  const { id } = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as {
    id: number;
  };

  const tokens = await prisma.refreshToken.findMany({
    where: {
      userId: id,
    },
  });

  let matchedToken = null;

  for (let token of tokens) {
    const hashedRefreshToken = createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    const isMatch = hashedRefreshToken === token.token;

    if (isMatch) {
      matchedToken = token;
      break;
    }
  }

  if (!matchedToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  await prisma.refreshToken.delete({
    where: {
      id: matchedToken.id,
    },
  });
};

export const forgotPassword = async (data: ForgotPassData) => {
  const user = await prisma.user.findFirst({
    where: {
      email: data.email,
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  await storeOtp(data.email);

  return {
    message: "OTP sent successfully",
  };
};

export const changePassword = async (id: number, newPass: string) => {
  const hashedPass = await bcrypt.hash(newPass, 10);

  await prisma.user.update({
    where: {
      id: id,
    },
    data: {
      password: hashedPass,
    },
  });

  return {
    message: "Password changed successfully",
  };
};

export const resetPassword = async (data: ResetPassData) => {
  const user = await prisma.user.findFirst({
    where: {
      email: data.email,
    },
  });

  if (!user) {
    throw new AppError("User not found", 401);
  }

  const otpRecord = await prisma.otp.findFirst({
    where: {
      email: data.email,
    },
  });

  if (!otpRecord?.verified) {
    throw new AppError("Email not verified", 400);
  }

  await changePassword(user.id, data.newPassword);

  await prisma.otp.deleteMany({
    where: {
      email: data.email,
    },
  });

  return {
    message: "Password reset successfully",
  };
};
