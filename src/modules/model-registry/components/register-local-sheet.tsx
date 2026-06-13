"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fieldClassName, modelRegistryUi, selectClassName } from "@/modules/model-registry/constants/model-registry-ui";
import { MODEL_OWNERS, MODEL_TASKS } from "@/modules/model-registry/types";
import { cn } from "@/lib/utils";

type RegisterLocalSheetProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: { modelName: string; task: (typeof MODEL_TASKS)[number]; format: string; owner: string }) => string;
  onViewModel: (id: string) => void;
};

export function RegisterLocalSheet({ open, onClose, onSubmit, onViewModel }: RegisterLocalSheetProps) {
  const [modelName, setModelName] = useState("");
  const [task, setTask] = useState<(typeof MODEL_TASKS)[number]>("Chat");
  const [format, setFormat] = useState("LoRA Adapter");
  const [owner, setOwner] = useState<string>(MODEL_OWNERS[0]);

  useEffect(() => {
    if (open) {
      setModelName("");
      setTask("Chat");
      setFormat("LoRA Adapter");
      setOwner(MODEL_OWNERS[0]);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelName.trim()) return;
    const id = onSubmit({ modelName: modelName.trim(), task, format, owner });
    onClose();
    onViewModel(id);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className={cn("text-[#ff5001]", modelRegistryUi.section)}>Register Local Model</h2>
          <button type="button" onClick={onClose} className="text-[#a1a1aa] hover:text-[#551d00]" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto p-4">
          <div className="space-y-4">
            <Field label="Model Name">
              <Input value={modelName} onChange={(e) => setModelName(e.target.value)} placeholder="e.g. Internal Invoice Assistant v3" className={fieldClassName} required />
            </Field>
            <Field label="Task">
              <select value={task} onChange={(e) => setTask(e.target.value as (typeof MODEL_TASKS)[number])} className={selectClassName}>
                {MODEL_TASKS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Format">
              <select value={format} onChange={(e) => setFormat(e.target.value)} className={selectClassName}>
                <option value="LoRA Adapter">LoRA Adapter</option>
                <option value="Full Weights">Full Weights</option>
                <option value="GGUF">GGUF</option>
                <option value="Safetensors">Safetensors</option>
              </select>
            </Field>
            <Field label="Model Owner">
              <select value={owner} onChange={(e) => setOwner(e.target.value)} className={selectClassName}>
                {MODEL_OWNERS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
          </div>
          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1">Register Model</Button>
          </div>
        </form>
      </aside>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className={modelRegistryUi.label}>{label}</span>
      {children}
    </label>
  );
}
