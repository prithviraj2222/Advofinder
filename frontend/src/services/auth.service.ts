import api from "@/lib/axios";
import { AdvocateRegisterFormData, LoginFormData, RegisterFormData } from "@/schemas/auth.schema";

export const loginUser = async (data: LoginFormData) => {
  const res = await api.post("/auth/login", data);
  return res.data;
};

export const logoutUser = async () => {
  const res = await api.post("/auth/logout");
  return res.data;
};

export const sendOtp = async (email: string) => {
  const res = await api.post("/auth/send-otp", { email });
  return res.data;
};

export const verifyOtp = async (data: { email: string; otp: string }) => {
  const res = await api.post("/auth/verify-otp", data);
  return res.data;
};

export const registerUser = async (data: RegisterFormData) => {
    const res = await api.post("/auth/register-user", data);
    return res.data;
}

export const registerAdvocate = async (data: AdvocateRegisterFormData) => {
    const res = await api.post("/auth/register-advocate", data);
    return res.data;
}