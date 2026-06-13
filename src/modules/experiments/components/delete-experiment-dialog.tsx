"use client";

import { Button } from "@/components/ui/button";
import type { Experiment } from "@/modules/experiments/types";
import type { AITask } from "@/modules/tasks/types";

type DeleteExperimentDialogProps = {
  experiment: Experiment | null;
  tasks: AITask[];
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteExperimentDialog({
  experiment,
  tasks,
  onClose,
  onConfirm,
}: DeleteExperimentDialogProps) {
  if (!experiment) return null;

  const relatedCount = tasks.filter((t) => t.experimentId === experiment.id).length;

  return (
    <>
      <button type="button" className="fixed inset-0 z-[60] bg-black/40" aria-label="Close" onClick={onClose} />
      <div
        role="alertdialog"
        aria-labelledby="delete-experiment-title"
        className="fixed top-1/2 left-1/2 z-[61] w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-white p-6 shadow-xl"
      >
        <h2 id="delete-experiment-title" className="text-lg font-semibold text-[#ff5001]">
          Delete experiment?
        </h2>
        <p className="mt-2 text-[14px] leading-5 text-[#5d5d5d]">
          You are about to delete <strong className="text-[#551d00]">{experiment.name}</strong>.
          {relatedCount > 0 ? (
            <>
              {" "}
              This experiment has {relatedCount} related task{relatedCount === 1 ? "" : "s"}. Deleting it may
              unlink related tasks.
            </>
          ) : (
            " This action cannot be undone."
          )}
        </p>
        <div className="mt-6 flex gap-2">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" className="flex-1" onClick={onConfirm}>
            Delete
          </Button>
        </div>
      </div>
    </>
  );
}
