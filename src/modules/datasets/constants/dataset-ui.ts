export const datasetUi = {
  body: "text-[14px] leading-5",
  title: "text-2xl font-semibold leading-8 tracking-tight",
  subheading: "text-base leading-6 text-[#5d5d5d]",
  section: "text-lg font-semibold leading-7 tracking-tight",
  detailTitle: "text-lg font-semibold leading-tight text-[#ff5001]",
  metric: "text-2xl font-semibold leading-8 tabular-nums tracking-tight",
  label: "text-[12px] font-medium text-[#5d5d5d]",
} as const;

export {
  fieldClassName,
  searchFieldClassName,
  filterSelectClassName,
  filterSelectClassName as selectClassName,
} from "@/modules/tasks/constants/task-ui";

export const WIZARD_STEPS = [
  "Select Source",
  "Dataset Info",
  "Preview Data",
  "Schema Mapping",
  "Validation Result",
  "Save Dataset",
] as const;

export const HF_IMPORT_STEPS = [
  "Connect Token",
  "Search Dataset",
  "Preview Dataset",
  "Configure Import",
  "Import Progress",
] as const;

export const HF_IMPORT_VALIDATION_CHECKS = [
  "Repository access verified",
  "Config name validated",
  "Split availability confirmed",
  "Schema features mapped",
  "License accepted",
] as const;

export const DETAIL_TABS = [
  { id: "overview", label: "Overview" },
  { id: "rag-documents", label: "Documents", ragOnly: true },
  { id: "rag-index", label: "Search settings", ragOnly: true },
  { id: "rag-chunks", label: "Passages", ragOnly: true },
  { id: "preview", label: "Preview" },
  { id: "schema", label: "Schema" },
  { id: "validation", label: "Validation" },
  { id: "huggingface", label: "Hugging Face Source" },
  { id: "versions", label: "Versions" },
  { id: "split", label: "Split" },
  { id: "usage", label: "Usage / Lineage" },
  { id: "activity", label: "Activity Log" },
] as const;

export const RAG_INDEX_STATUS_STYLES: Record<
  string,
  { bg: string; text: string }
> = {
  "Not Indexed": { bg: "bg-[#f4f4f5]", text: "text-[#71717a]" },
  Indexing: { bg: "bg-[#fff7ed]", text: "text-[#c2410c]" },
  Ready: { bg: "bg-[#ecfdf3]", text: "text-[#15803d]" },
  Stale: { bg: "bg-[#fef3c7]", text: "text-[#b45309]" },
  Failed: { bg: "bg-[#fef2f2]", text: "text-[#dc2626]" },
};

export const panelClassName = "rounded-lg border border-[#e2e8f0] bg-[#fafafa]";
export const tableWrapClassName = "overflow-x-auto rounded-lg border border-[#e2e8f0] bg-white";
