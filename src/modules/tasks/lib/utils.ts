import type { AITask, TaskStatus, TaskType } from "@/modules/tasks/types";

export function formatDuration(ms: number): string {
  if (ms <= 0) return "—";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatLogTime(date = new Date()): string {
  return date.toLocaleTimeString("en-US", { hour12: false });
}

export function generateTaskId(): string {
  return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function averageDurationMs(tasks: AITask[]): number {
  const completed = tasks.filter((t) => t.status === "Completed" && t.durationMs > 0);
  if (completed.length === 0) return 0;
  return Math.round(completed.reduce((sum, t) => sum + t.durationMs, 0) / completed.length);
}

export function activeGpuUsage(tasks: AITask[]): number {
  const running = tasks.filter((t) => t.status === "Running" || t.status === "Retrying");
  if (running.length === 0) return 0;
  const total = running.reduce((sum, t) => sum + t.resourceUsage.gpu, 0);
  return Math.round(total / running.length);
}

export const statusStyles: Record<
  TaskStatus,
  { bg: string; text: string; dot: string }
> = {
  Draft: { bg: "bg-[#f4f4f5]", text: "text-[#5d5d5d]", dot: "bg-[#a1a1aa]" },
  Queued: { bg: "bg-[#eff6ff]", text: "text-[#2563eb]", dot: "bg-[#3b82f6]" },
  Running: { bg: "bg-[#fff7e6]", text: "text-[#b45309]", dot: "bg-[#f59e0b]" },
  Paused: { bg: "bg-[#f5f3ff]", text: "text-[#7c3aed]", dot: "bg-[#8b5cf6]" },
  Completed: { bg: "bg-[#ecfdf3]", text: "text-[#15803d]", dot: "bg-[#22c55e]" },
  Failed: { bg: "bg-[#fef2f2]", text: "text-[#dc2626]", dot: "bg-[#ef4444]" },
  Cancelled: { bg: "bg-[#f4f4f5]", text: "text-[#71717a]", dot: "bg-[#a1a1aa]" },
  Retrying: { bg: "bg-[#fff0e8]", text: "text-[#c2410c]", dot: "bg-[#ff5001]" },
};

export const typeIcons: Record<TaskType, string> = {
  Training: "🧠",
  "Fine-tuning": "⚙️",
  Evaluation: "📊",
  Inference: "⚡",
  Generation: "✨",
  Export: "📦",
  "Dataset Processing": "🗂️",
  Benchmark: "🏁",
  "RAG Indexing": "📑",
  "RAG QA Generation": "❓",
  "Embedding Fine-tuning": "🔍",
  "RAG Evaluation": "🎯",
};

export const defaultHyperparameters = {
  epochs: 3,
  batchSize: 8,
  learningRate: 0.0002,
  maxToken: 4096,
  temperature: 0.7,
  enableCheckpoint: true,
  enableEvaluationAfterRun: true,
};

export function buildDefaultTimeline(): AITask["timeline"] {
  return [
    { id: "created", label: "Created", status: "completed" },
    { id: "queued", label: "Queued", status: "pending" },
    { id: "started", label: "Started", status: "pending" },
    { id: "running", label: "Running", status: "pending" },
    { id: "checkpoint", label: "Saving Checkpoint", status: "pending" },
    { id: "evaluation", label: "Evaluation", status: "pending" },
    { id: "completed", label: "Completed", status: "pending" },
  ];
}
