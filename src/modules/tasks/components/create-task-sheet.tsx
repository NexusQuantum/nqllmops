"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { defaultHyperparameters } from "@/modules/tasks/lib/utils";
import { cn } from "@/lib/utils";
import {
  COMPUTE_TARGETS,
  ENGINE_PLUGINS,
  TASK_PRIORITIES,
  TASK_TYPES,
  type CreateTaskInput,
  type EnginePlugin,
  type ComputeTarget,
  type Experiment,
  type TaskPriority,
  type TaskType,
} from "@/modules/tasks/types";

import { selectClassName, taskUi } from "@/modules/tasks/constants/task-ui";

type CreateTaskSheetProps = {
  open: boolean;
  experiments: Experiment[];
  defaultExperimentId?: string | null;
  onClose: () => void;
  onSubmit: (input: CreateTaskInput) => void;
};

export function CreateTaskSheet({
  open,
  experiments,
  defaultExperimentId,
  onClose,
  onSubmit,
}: CreateTaskSheetProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [form, setForm] = useState({
    name: "",
    experimentId: "",
    type: "Fine-tuning" as TaskType,
    description: "",
    baseModel: "meta-llama/Llama-3.1-8B-Instruct",
    dataset: "",
    engine: ENGINE_PLUGINS[0] as EnginePlugin,
    computeTarget: COMPUTE_TARGETS[1] as ComputeTarget,
    gpuRequired: 1,
    priority: "Medium" as TaskPriority,
    hyperparameters: { ...defaultHyperparameters },
  });

  useEffect(() => {
    if (open && experiments.length > 0) {
      setForm((f) => ({
        ...f,
        experimentId:
          defaultExperimentId && experiments.some((e) => e.id === defaultExperimentId)
            ? defaultExperimentId
            : f.experimentId || experiments[0].id,
      }));
    }
  }, [open, experiments, defaultExperimentId]);

  if (!open) return null;

  const canSubmit = experiments.length > 0;
  const experimentLocked =
    !!defaultExperimentId && experiments.some((e) => e.id === defaultExperimentId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.experimentId) return;
    onSubmit({
      name: form.name.trim(),
      experimentId: form.experimentId,
      type: form.type,
      description: form.description.trim(),
      baseModel: form.baseModel.trim(),
      dataset: form.dataset.trim() || "—",
      engine: form.engine,
      computeTarget: form.computeTarget,
      gpuRequired: form.gpuRequired,
      priority: form.priority,
      hyperparameters: form.hyperparameters,
    });
  };

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-50 bg-black/40"
        aria-label="Close create task"
        onClick={onClose}
      />
      <aside
        className="fixed top-0 right-0 z-50 flex h-full w-full max-w-lg flex-col border-l border-border bg-white shadow-xl"
        role="dialog"
        aria-labelledby="create-task-title"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="create-task-title" className={cn("text-[#ff5001]", taskUi.section)}>
              Create AI Task
            </h2>
            <p className={cn("mt-0.5", taskUi.subheading)}>
              Configure and queue a new model operation job.
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <Field label="Task Name" required>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Fine-tune WMS Assistant"
                required
              />
            </Field>
            <Field label="Experiment" required helper="Choose the experiment where this task belongs.">
              {experiments.length === 0 ? (
                <p className="rounded-md border border-dashed border-border bg-[#fafafa] px-3 py-2 text-[13px] text-[#5d5d5d]">
                  Create an experiment first before creating a task.
                </p>
              ) : (
                <select
                  className={selectClassName}
                  value={form.experimentId}
                  onChange={(e) => setForm((f) => ({ ...f, experimentId: e.target.value }))}
                  required
                  disabled={experimentLocked}
                  aria-label="Select experiment"
                >
                  <option value="" disabled>
                    Select experiment
                  </option>
                  {experiments.map((experiment) => (
                    <option key={experiment.id} value={experiment.id}>
                      {experiment.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Task Type">
                <select
                  className={selectClassName}
                  value={form.type}
                  onChange={(e) => {
                    const type = e.target.value as TaskType;
                    const engineByType: Partial<Record<TaskType, EnginePlugin>> = {
                      "RAG Indexing": "RAG Indexer",
                      "RAG QA Generation": "RAG QA Generator",
                      "Embedding Fine-tuning": "Embedding Trainer",
                      "RAG Evaluation": "RAG Evaluator",
                    };
                    setForm((f) => ({
                      ...f,
                      type,
                      engine: engineByType[type] ?? f.engine,
                    }));
                  }}
                >
                  {TASK_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Priority">
                <select
                  className={selectClassName}
                  value={form.priority}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      priority: e.target.value as (typeof TASK_PRIORITIES)[number],
                    }))
                  }
                >
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Description">
              <textarea
                className={cn(selectClassName, "min-h-[72px] resize-y py-2")}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="What this AI job should accomplish..."
              />
            </Field>
            <Field label="Base Model">
              <Input
                value={form.baseModel}
                onChange={(e) => setForm((f) => ({ ...f, baseModel: e.target.value }))}
              />
            </Field>
            <Field label="Dataset">
              <Input
                value={form.dataset}
                onChange={(e) => setForm((f) => ({ ...f, dataset: e.target.value }))}
                placeholder="dataset.jsonl or —"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Processing engine">
                <select
                  className={selectClassName}
                  value={form.engine}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      engine: e.target.value as (typeof ENGINE_PLUGINS)[number],
                    }))
                  }
                >
                  {ENGINE_PLUGINS.map((eng) => (
                    <option key={eng} value={eng}>
                      {eng}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Compute Target">
                <select
                  className={selectClassName}
                  value={form.computeTarget}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      computeTarget: e.target.value as (typeof COMPUTE_TARGETS)[number],
                    }))
                  }
                >
                  {COMPUTE_TARGETS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="GPU Required">
              <Input
                type="number"
                min={0}
                max={8}
                value={form.gpuRequired}
                onChange={(e) =>
                  setForm((f) => ({ ...f, gpuRequired: Number(e.target.value) || 0 }))
                }
              />
            </Field>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="text-[14px] font-medium text-[#ff5001] hover:underline"
            >
              {showAdvanced ? "Hide" : "Show"} Advanced Configuration
            </button>

            {showAdvanced ? (
              <div className="space-y-3 rounded-lg border border-border bg-[#fafafa] p-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Epochs">
                    <Input
                      type="number"
                      min={1}
                      value={form.hyperparameters.epochs}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hyperparameters: {
                            ...f.hyperparameters,
                            epochs: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Batch Size">
                    <Input
                      type="number"
                      min={1}
                      value={form.hyperparameters.batchSize}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hyperparameters: {
                            ...f.hyperparameters,
                            batchSize: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Learning Rate">
                    <Input
                      type="number"
                      step="0.00001"
                      value={form.hyperparameters.learningRate}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hyperparameters: {
                            ...f.hyperparameters,
                            learningRate: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Max Token">
                    <Input
                      type="number"
                      value={form.hyperparameters.maxToken}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hyperparameters: {
                            ...f.hyperparameters,
                            maxToken: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Temperature">
                    <Input
                      type="number"
                      step="0.1"
                      min={0}
                      max={2}
                      value={form.hyperparameters.temperature}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          hyperparameters: {
                            ...f.hyperparameters,
                            temperature: Number(e.target.value),
                          },
                        }))
                      }
                    />
                  </Field>
                </div>
                <label className="flex items-center gap-2 text-[14px] text-[#551d00]">
                  <input
                    type="checkbox"
                    checked={form.hyperparameters.enableCheckpoint}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        hyperparameters: {
                          ...f.hyperparameters,
                          enableCheckpoint: e.target.checked,
                        },
                      }))
                    }
                  />
                  Enable Checkpoint
                </label>
                <label className="flex items-center gap-2 text-[14px] text-[#551d00]">
                  <input
                    type="checkbox"
                    checked={form.hyperparameters.enableEvaluationAfterRun}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        hyperparameters: {
                          ...f.hyperparameters,
                          enableEvaluationAfterRun: e.target.checked,
                        },
                      }))
                    }
                  />
                  Enable Evaluation After Run
                </label>
              </div>
            ) : null}
          </div>

          <div className="flex gap-2 border-t border-border px-5 py-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={!canSubmit}>
              Create &amp; Queue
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
      <span className={taskUi.label}>
        {label}
        {required ? " *" : ""}
      </span>
      {helper ? <p className="text-[12px] leading-4 text-[#5d5d5d]">{helper}</p> : null}
      {children}
    </label>
  );
}

