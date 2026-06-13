"use client";

import { Check } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

type DatasetWizardStepperProps = {
  steps: readonly string[];
  currentStep: number;
};

export function DatasetWizardStepper({ steps, currentStep }: DatasetWizardStepperProps) {
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="border-b border-[#e2e8f0] bg-[#fafafa] px-5 py-4">
      <div className="mb-2 flex items-center justify-between gap-2 text-[12px]">
        <span className="text-[#5d5d5d]">
          Step {currentStep + 1} of {steps.length}
        </span>
        <span className="font-medium text-[#ff5001]">{steps[currentStep]}</span>
      </div>
      <Progress value={progress} className="h-1" />
      <ol className="mt-4 hidden gap-0 sm:flex" aria-label="Wizard progress">
        {steps.map((label, index) => {
          const done = index < currentStep;
          const active = index === currentStep;
          return (
            <li key={label} className="flex min-w-0 flex-1 items-center last:flex-none">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-semibold transition-colors",
                    done && "bg-[#ff5001] text-white",
                    active && "border-2 border-[#ff5001] bg-white text-[#ff5001]",
                    !done && !active && "border border-[#e2e8f0] bg-white text-[#a1a1aa]"
                  )}
                  aria-current={active ? "step" : undefined}
                >
                  {done ? <Check className="size-3.5" strokeWidth={2.5} /> : index + 1}
                </span>
                <span
                  className={cn(
                    "hidden truncate text-[11px] font-medium lg:inline",
                    active ? "text-[#ff5001]" : done ? "text-[#551d00]" : "text-[#a1a1aa]"
                  )}
                >
                  {label}
                </span>
              </div>
              {index < steps.length - 1 ? (
                <div
                  className={cn(
                    "mx-2 h-px min-w-[12px] flex-1",
                    done ? "bg-[#ff5001]/40" : "bg-[#e2e8f0]"
                  )}
                  aria-hidden
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
