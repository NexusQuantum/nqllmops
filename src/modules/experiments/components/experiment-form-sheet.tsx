"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { selectClassName, experimentUi } from "@/modules/experiments/constants/experiment-ui";
import {
  BASE_MODELS,
  DATASETS,
  EXPERIMENT_STATUSES,
  SUCCESS_METRICS,
  type CreateExperimentInput,
  type Experiment,
} from "@/modules/experiments/types";

type ExperimentFormSheetProps = {
  open: boolean;
  mode: "create" | "edit";
  experiment?: Experiment | null;
  onClose: () => void;
  onSubmit: (input: CreateExperimentInput) => void;
};

const defaultForm: CreateExperimentInput = {
  name: "",
  description: "",
  objective: "",
  owner: "Admin-NQR",
  baseModel: BASE_MODELS[0],
  dataset: DATASETS[0],
  successMetric: SUCCESS_METRICS[0],
  evaluationThreshold: "Accuracy must be above 85%",
  status: "Draft",
  tags: [],
  notes: "",
};

export function ExperimentFormSheet({
  open,
  mode,
  experiment,
  onClose,
  onSubmit,
}: ExperimentFormSheetProps) {
  const [form, setForm] = useState<CreateExperimentInput>(defaultForm);
  const [tagsInput, setTagsInput] = useState("");

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && experiment) {
      setForm({
        name: experiment.name,
        description: experiment.description,
        objective: experiment.objective,
        owner: experiment.owner,
        baseModel: experiment.baseModel,
        dataset: experiment.dataset,
        successMetric: experiment.successMetric,
        evaluationThreshold: experiment.evaluationThreshold,
        status: experiment.status,
        tags: [...experiment.tags],
        notes: experiment.notes,
      });
      setTagsInput(experiment.tags.join(", "));
    } else {
      setForm(defaultForm);
      setTagsInput("");
    }
  }, [open, mode, experiment]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    onSubmit({ ...form, name: form.name.trim(), tags });
  };

  const title = mode === "create" ? "Create Experiment" : "Edit Experiment";

  return (
    <>
      <button type="button" className="fixed inset-0 z-50 bg-black/40" aria-label="Close" onClick={onClose} />
      <aside
        className="fixed top-0 right-0 z-50 flex h-full w-full max-w-lg flex-col border-l border-border bg-white shadow-xl"
        role="dialog"
        aria-labelledby="experiment-form-title"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="experiment-form-title" className={cn("text-[#ff5001]", experimentUi.section)}>
              {title}
            </h2>
            <p className={cn("mt-0.5", experimentUi.subheading)}>
              {mode === "create"
                ? "Define a new LLM experiment to group related AI tasks."
                : "Update experiment configuration and metadata."}
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <Field label="Experiment Name" required>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. WMS Assistant Alpha"
                required
              />
            </Field>
            <Field label="Description">
              <textarea
                className={cn(selectClassName, "min-h-[72px] py-2")}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="What is this experiment about?"
              />
            </Field>
            <Field label="Objective">
              <textarea
                className={cn(selectClassName, "min-h-[60px] py-2")}
                value={form.objective}
                onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))}
                placeholder="What outcome are you measuring?"
              />
            </Field>
            <Field label="Owner">
              <Input
                value={form.owner}
                onChange={(e) => setForm((f) => ({ ...f, owner: e.target.value }))}
              />
            </Field>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Base Model">
                <select
                  className={selectClassName}
                  value={form.baseModel}
                  onChange={(e) => setForm((f) => ({ ...f, baseModel: e.target.value }))}
                >
                  {BASE_MODELS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Dataset">
                <select
                  className={selectClassName}
                  value={form.dataset}
                  onChange={(e) => setForm((f) => ({ ...f, dataset: e.target.value }))}
                >
                  {DATASETS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Success Metric">
                <select
                  className={selectClassName}
                  value={form.successMetric}
                  onChange={(e) => setForm((f) => ({ ...f, successMetric: e.target.value }))}
                >
                  {SUCCESS_METRICS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select
                  className={selectClassName}
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value as CreateExperimentInput["status"],
                    }))
                  }
                >
                  {EXPERIMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Evaluation Threshold">
              <Input
                value={form.evaluationThreshold}
                onChange={(e) => setForm((f) => ({ ...f, evaluationThreshold: e.target.value }))}
                placeholder="e.g. Accuracy must be above 85%"
              />
            </Field>
            <Field label="Tags" helper="Comma-separated">
              <Input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="WMS, Fine-tuning"
              />
            </Field>
            <Field label="Notes">
              <textarea
                className={cn(selectClassName, "min-h-[72px] py-2")}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </Field>
          </div>

          <div className="flex gap-2 border-t border-border px-5 py-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {mode === "create" ? "Create Experiment" : "Save Changes"}
            </Button>
          </div>
        </form>
      </aside>
    </>
  );
}

function Field({
  label,
  required,
  helper,
  children,
}: {
  label: string;
  required?: boolean;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={experimentUi.label}>
        {label}
        {required ? <span className="text-[#ff5001]"> *</span> : null}
      </span>
      {helper ? <p className="text-[12px] text-[#5d5d5d]">{helper}</p> : null}
      {children}
    </label>
  );
}
