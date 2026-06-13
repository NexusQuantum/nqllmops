"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/modules/experiments/lib/utils";
import type { Experiment } from "@/modules/experiments/types";

type ExperimentActivityModalProps = {
  open: boolean;
  experiment: Experiment;
  onClose: () => void;
};

export function ExperimentActivityModal({ open, experiment, onClose }: ExperimentActivityModalProps) {
  if (!open) return null;

  const items = experiment.activityHistory;

  return (
    <>
      <button type="button" className="fixed inset-0 z-[60] bg-black/40" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-labelledby="experiment-activity-title"
        className="fixed top-1/2 left-1/2 z-[61] flex max-h-[min(80vh,640px)] w-full max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border border-[#e8e8e8] bg-white shadow-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <h2 id="experiment-activity-title" className="text-base font-semibold text-[#ff5001]">
              Activity history
            </h2>
            <p className="text-[12px] text-[#5d5d5d]">{experiment.name}</p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close activity log">
            <X className="size-4" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {items.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-[#5d5d5d]">No activity recorded yet.</p>
          ) : (
            <ul>
              {items.map((item, index) => (
                <li
                  key={item.id}
                  className="flex gap-3 border-b border-[#f0f0f0] py-2.5 last:border-0"
                >
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#ff5001]" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-5 text-[#551d00]">{item.message}</p>
                    <p className="mt-0.5 text-[11px] text-[#a1a1aa]">{formatDateTime(item.createdAt)}</p>
                  </div>
                  {index === 0 ? (
                    <span className="shrink-0 rounded bg-[#fff0e8] px-1.5 py-0.5 text-[10px] font-medium text-[#ff5001]">
                      Latest
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-border px-4 py-2.5">
          <Button type="button" variant="outline" size="sm" className="w-full" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </>
  );
}
