"use client";

import { CheckCircle2, AlertCircle, Info, XCircle, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ToastMessage } from "@/modules/model-registry/types";

type ModelToastContainerProps = {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
};

const variantStyles = {
  success: { bg: "bg-[#ecfdf3]", border: "border-[#bbf7d0]", icon: CheckCircle2, iconColor: "text-[#15803d]" },
  error: { bg: "bg-[#fef2f2]", border: "border-[#fecaca]", icon: XCircle, iconColor: "text-[#dc2626]" },
  warning: { bg: "bg-[#fef3c7]", border: "border-[#fde68a]", icon: AlertCircle, iconColor: "text-[#b45309]" },
  info: { bg: "bg-[#eff6ff]", border: "border-[#bfdbfe]", icon: Info, iconColor: "text-[#1d4ed8]" },
};

export function ModelToastContainer({ toasts, onDismiss }: ModelToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => {
        const style = variantStyles[toast.variant];
        const Icon = style.icon;
        return (
          <div
            key={toast.id}
            className={cn(
              "flex w-80 items-start gap-3 rounded-lg border p-3 shadow-lg",
              style.bg,
              style.border
            )}
          >
            <Icon className={cn("mt-0.5 size-4 shrink-0", style.iconColor)} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-[#551d00]">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-[12px] text-[#5d5d5d]">{toast.description}</p>
              ) : null}
            </div>
            <button type="button" onClick={() => onDismiss(toast.id)} className="shrink-0 text-[#a1a1aa] hover:text-[#551d00]">
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
