import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { filterSelectClassName, taskUi } from "@/modules/tasks/constants/task-ui";

type FilterSelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
  showLabel?: boolean;
};

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  className,
  showLabel = false,
}: FilterSelectProps) {
  return (
    <label className={cn("relative flex min-w-0 flex-col gap-1.5", className)}>
      {showLabel ? (
        <span className={cn(taskUi.label, "normal-case")}>{label}</span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(filterSelectClassName, "w-full truncate pr-8")}
          aria-label={label}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-[#ff5001]/70"
          aria-hidden
        />
      </div>
    </label>
  );
}
