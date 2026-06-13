export const taskUi = {
  body: "text-[14px] leading-5",
  title: "text-2xl font-semibold leading-8 tracking-tight",
  subheading: "text-base leading-6 text-[#5d5d5d]",
  section: "text-lg font-semibold leading-7 tracking-tight",
  metric: "text-2xl font-semibold leading-8 tabular-nums tracking-tight",
  label: "text-[12px] font-medium text-[#5d5d5d]",
} as const;

/** Figma Input field (node 5:6096) — shared search & filter controls */
export const fieldClassName =
  "h-8 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-[14px] leading-5 text-[#551d00] shadow-none outline-none transition-[color,box-shadow] placeholder:text-[#551d00]/60 focus-visible:border-[#ff5001] focus-visible:ring-2 focus-visible:ring-[#ff5001]/20 disabled:cursor-not-allowed disabled:opacity-50";

export const searchFieldClassName = cnField(
  "pl-9"
);

export const filterSelectClassName = cnField(
  "cursor-pointer appearance-none pr-8 font-medium text-[#551d00]"
);

function cnField(extra: string) {
  return `${fieldClassName} ${extra}`;
}

// Legacy export — prefer filterSelectClassName
export const selectClassName = filterSelectClassName;
