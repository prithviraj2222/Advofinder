"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { useAuthStore } from "@/store/auth.store";
import api from "@/lib/axios";

export function AppProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            retry: 1,
          },
        },
      }),
  );

  const hasRestored = useRef(false);

  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;

    const token = useAuthStore.getState().accessToken;

    const restoreSession = async () => {
      try {
        const res = await api.post("/auth/refresh-token");
        const newAccessToken: string = res.data.data.accessToken;
        useAuthStore.getState().setAccessToken(newAccessToken);

        const userRes = await api.get("/users/me");
        useAuthStore.getState().setAuth(userRes.data.data, newAccessToken);
      } catch (error) {
        useAuthStore.getState().logout();
      } finally {
        useAuthStore.getState().setAuthLoading(false);
      }
    };

    if (!token) {
      try {
        restoreSession();
      } catch (error) {}
    } else {
      useAuthStore.getState().setAuthLoading(false);
    }
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster richColors position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
