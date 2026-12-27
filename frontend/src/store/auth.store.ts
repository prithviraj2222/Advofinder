import { useState } from "react";
import { create } from "zustand";

export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "USER" | "LAWYER" | "ADMIN";
  profileImage?: string | null;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthLoading: boolean;
  setAuthLoading: (isAuthLoading: boolean) => void;
  setAuth: (user: AuthUser, accessToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthLoading: true,
  setAuthLoading: (isAuthLoading) => set({isAuthLoading}),
  setAuth: (user, accessToken) => set({ user, accessToken }),
  setAccessToken: (accessToken) => set({ accessToken }),
  logout: () => set({ user: null, accessToken: null }),
}));