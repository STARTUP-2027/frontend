"use client";

import React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ThemeProvider } from "../src/app/theme";
import { AuthProvider } from "../src/app/context/AuthContext";
import { CourseProvider } from "../src/app/context/CourseContext";
import { ToastProvider } from "../src/components/ui/Toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <CourseProvider>{children}</CourseProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </NextThemesProvider>
  );
}
