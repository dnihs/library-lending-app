import { create } from "zustand";

// Various toast variants
export type ToastVariant = "success" | "danger" | "info";

interface ToastStoreState {
  show: boolean;
  message: string;
  variant: ToastVariant;
  showToast: (message: string, variant?: ToastVariant) => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastStoreState>((set) => ({
  show: false,
  message: "",
  variant: "success",

  // Open a toast notification that stays across route changes
  showToast: (message, variant = "success") => {
    set({ show: true, message, variant });
  },

  // Hide the toast while keeping its text until the fade-out finishes
  hideToast: () => {
    set({ show: false });
  },
}));
