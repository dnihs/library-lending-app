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

  showToast: (message, variant = "success") => {
    set({ show: true, message, variant });
  },

  hideToast: () => {
    set({ show: false });
  },
}));
