"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { RegistryModel } from "@/modules/model-registry/types";

type ArchiveModelDialogProps = {
  model: RegistryModel | null;
  onClose: () => void;
  onConfirm: () => void;
};

export function ArchiveModelDialog({ model, onClose, onConfirm }: ArchiveModelDialogProps) {
  if (!model) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
      <div className="relative w-full max-w-md rounded-lg border border-border bg-white p-6 shadow-xl">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-[#a1a1aa] hover:text-[#551d00]" aria-label="Close">
          <X className="size-4" />
        </button>
        <h2 className="text-lg font-semibold text-[#ff5001]">Archive model?</h2>
        <p className="mt-2 text-[14px] text-[#5d5d5d]">
          <strong className="text-[#551d00]">{model.modelName}</strong> will be moved to archived status and hidden from the default registry view.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>Archive</Button>
        </div>
      </div>
    </div>
  );
}
