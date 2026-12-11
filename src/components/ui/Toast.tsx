"use client";

import React, { createContext, useCallback, useContext } from "react";
import { GraduationCap } from "lucide-react";
import { ToastContainer, toast as toastify } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const toast = useCallback((message: string, type: ToastType = "info") => {
    if (type === "success") {
      toastify.success(message);
    } else if (type === "error") {
      toastify.error(message);
    } else if (type === "warning") {
      toastify.warning(message);
    } else {
      toastify.info(message);
    }
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <ToastContainer
        position="top-center"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        closeButton={false}
        pauseOnHover
        draggable
        theme="colored"
        icon={
          <span className="w-8 h-8 mr-3 rounded-full bg-white/25 border border-white/40 flex items-center justify-center shrink-0 shadow-sm">
            <GraduationCap className="w-4 h-4 text-white" />
          </span>
        }
        style={{ width: "auto", maxWidth: "460px" }}
        toastStyle={{
          borderRadius: "14px",
          padding: "14px 18px",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.16)",
          fontSize: "13.5px",
          fontWeight: 600,
          lineHeight: 1.45,
          gap: "10px",
        }}
      />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
