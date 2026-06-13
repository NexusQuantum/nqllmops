import type { AITask, TaskStatus } from "@/modules/tasks/types";

import type { Experiment, ExperimentStatus, ExperimentTaskStats } from "../types";

export function generateExperimentId(): string {
  return `exp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateActivityId(): string {
  return `act-${Date.now().toString(36)}`;
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDuration(ms: number): string {
  if (ms <= 0) return "—";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${totalSeconds}s`;
}

export function getTasksForExperiment(tasks: AITask[], experimentId: string): AITask[] {
  return tasks.filter((t) => t.experimentId === experimentId);
}

export function getExperimentTaskStats(tasks: AITask[], experimentId: string): ExperimentTaskStats {
  const related = getTasksForExperiment(tasks, experimentId);
  const totalTasks = related.length;
  const runningTasks = related.filter(
    (t) => t.status === "Running" || t.status === "Retrying"
  ).length;
  const queuedTasks = related.filter((t) => t.status === "Queued").length;
  const completedTasks = related.filter((t) => t.status === "Completed").length;
  const failedTasks = related.filter((t) => t.status === "Failed").length;
  const overallProgress =
    totalTasks > 0
      ? Math.round(related.reduce((sum, t) => sum + t.progress, 0) / totalTasks)
      : 0;
  const completedWithDuration = related.filter((t) => t.durationMs > 0);
  const averageDurationMs =
    completedWithDuration.length > 0
      ? Math.round(
          completedWithDuration.reduce((sum, t) => sum + t.durationMs, 0) /
            completedWithDuration.length
        )
      : 0;

  return {
    totalTasks,
    runningTasks,
    queuedTasks,
    completedTasks,
    failedTasks,
    overallProgress,
    averageDurationMs,
  };
}

export function deriveExperimentStatus(
  experiment: Experiment,
  tasks: AITask[]
): ExperimentStatus {
  if (experiment.status === "Archived") return "Archived";

  const related = getTasksForExperiment(tasks, experiment.id);
  if (related.length === 0) {
    return experiment.status === "Draft" ? "Draft" : "Active";
  }
  if (related.some((t) => t.status === "Running" || t.status === "Retrying")) {
    return "Running";
  }
  if (related.some((t) => t.status === "Failed")) return "Failed";
  if (related.every((t) => t.status === "Completed")) return "Completed";
  return experiment.status === "Draft" ? "Draft" : "Active";
}

export function countTasksByStatus(tasks: AITask[], experimentId: string): Record<TaskStatus, number> {
  const related = getTasksForExperiment(tasks, experimentId);
  const counts = {
    Draft: 0,
    Queued: 0,
    Running: 0,
    Paused: 0,
    Completed: 0,
    Failed: 0,
    Cancelled: 0,
    Retrying: 0,
  } satisfies Record<TaskStatus, number>;
  for (const task of related) {
    counts[task.status] += 1;
  }
  return counts;
}

export const statusStyles: Record<
  ExperimentStatus,
  { bg: string; text: string; dot: string }
> = {
  Draft: { bg: "bg-[#f4f4f5]", text: "text-[#5d5d5d]", dot: "bg-[#a1a1aa]" },
  Active: { bg: "bg-[#eff6ff]", text: "text-[#2563eb]", dot: "bg-[#3b82f6]" },
  Running: { bg: "bg-[#fff7e6]", text: "text-[#b45309]", dot: "bg-[#f59e0b]" },
  Completed: { bg: "bg-[#ecfdf3]", text: "text-[#15803d]", dot: "bg-[#22c55e]" },
  Failed: { bg: "bg-[#fef2f2]", text: "text-[#dc2626]", dot: "bg-[#ef4444]" },
  Archived: { bg: "bg-[#f4f4f5]", text: "text-[#71717a]", dot: "bg-[#a1a1aa]" },
};
