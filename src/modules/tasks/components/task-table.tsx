"use client";

import type { ComponentType } from "react";
import {
  Copy,
  Eye,
  MoreHorizontal,
  Pause,
  Play,
  RotateCw,
  Square,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { taskUi } from "@/modules/tasks/constants/task-ui";
import { formatDateTime, formatDuration } from "@/modules/tasks/lib/utils";
import type { AITask } from "@/modules/tasks/types";
import { cn } from "@/lib/utils";

import { TaskStatusBadge } from "./task-status-badge";

type TaskTableProps = {
  tasks: AITask[];
  onView: (id: string) => void;
  onStart: (id: string) => void;
  onPause: (id: string) => void;
  onStop: (id: string) => void;
  onRetry: (id: string) => void;
  onClone: (id: string) => void;
  onDelete: (id: string) => void;
  onCreateClick: () => void;
};

const outputStyles: Record<string, string> = {
  None: "text-[#a1a1aa]",
  Pending: "text-[#b45309]",
  Ready: "text-[#15803d]",
  Failed: "text-[#dc2626]",
};

export function TaskTable({
  tasks,
  onView,
  onStart,
  onPause,
  onStop,
  onRetry,
  onClone,
  onDelete,
  onCreateClick,
}: TaskTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/10 px-6 py-16 text-center">
        <div className="mb-4 grid size-14 place-items-center rounded-full bg-[#fff0e8]">
          <Play className="size-6 text-[#ff5001]" />
        </div>
        <h3 className={cn("text-[#ff5001]", taskUi.section)}>No tasks found</h3>
        <p className={cn("mt-2 max-w-md", taskUi.subheading)}>
          Create your first AI task to start running model operations, evaluations, or training jobs.
        </p>
        <Button type="button" className="mt-6" onClick={onCreateClick}>
          Create Task
        </Button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-[#fafafa] text-[12px] font-medium uppercase tracking-wide text-[#5d5d5d]">
              <th className="px-3 py-2.5">Task Name</th>
              <th className="px-3 py-2.5">Type</th>
              <th className="px-3 py-2.5">Experiment</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="min-w-[120px] px-3 py-2.5">Progress</th>
              <th className="px-3 py-2.5">Compute</th>
              <th className="px-3 py-2.5">Engine</th>
              <th className="px-3 py-2.5">Started</th>
              <th className="px-3 py-2.5">Duration</th>
              <th className="px-3 py-2.5">Output</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr
                key={task.id}
                className="cursor-pointer border-b border-border last:border-none hover:bg-[#fffaf7]"
                onClick={() => onView(task.id)}
              >
                <td className="max-w-[220px] px-3 py-3">
                  <p className="truncate font-medium text-[#ff5001]">{task.name}</p>
                  <p className="truncate text-[12px] text-[#5d5d5d]">{task.id}</p>
                </td>
                <td className="px-3 py-3 text-[#551d00]">{task.type}</td>
                <td className="px-3 py-3 text-[#5d5d5d]">{task.experimentName}</td>
                <td className="px-3 py-3">
                  <TaskStatusBadge status={task.status} />
                </td>
                <td className="px-3 py-3">
                  <div className="flex min-w-[100px] flex-col gap-1">
                    <span className="text-[12px] tabular-nums text-[#5d5d5d]">{task.progress}%</span>
                    <Progress value={task.progress} />
                  </div>
                </td>
                <td className="px-3 py-3 text-[13px] text-[#5d5d5d]">{task.computeTarget}</td>
                <td className="px-3 py-3 text-[13px] text-[#5d5d5d]">{task.engine}</td>
                <td className="px-3 py-3 text-[13px] tabular-nums text-[#5d5d5d]">
                  {formatDateTime(task.startedAt)}
                </td>
                <td className="px-3 py-3 text-[13px] tabular-nums text-[#5d5d5d]">
                  {formatDuration(task.durationMs)}
                </td>
                <td
                  className={cn(
                    "px-3 py-3 text-[13px] font-medium",
                    outputStyles[task.outputStatus]
                  )}
                >
                  {task.outputStatus}
                </td>
                <td className="px-3 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <TaskRowActions
                    task={task}
                    isMenuOpen={openMenuId === task.id}
                    onToggleMenu={() =>
                      setOpenMenuId((current) => (current === task.id ? null : task.id))
                    }
                    onCloseMenu={() => setOpenMenuId(null)}
                    onView={() => onView(task.id)}
                    onStart={() => onStart(task.id)}
                    onPause={() => onPause(task.id)}
                    onStop={() => onStop(task.id)}
                    onRetry={() => onRetry(task.id)}
                    onClone={() => onClone(task.id)}
                    onDelete={() => onDelete(task.id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TaskRowActions({
  task,
  isMenuOpen,
  onToggleMenu,
  onCloseMenu,
  onView,
  onStart,
  onPause,
  onStop,
  onRetry,
  onClone,
  onDelete,
}: {
  task: AITask;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onView: () => void;
  onStart: () => void;
  onPause: () => void;
  onStop: () => void;
  onRetry: () => void;
  onClone: () => void;
  onDelete: () => void;
}) {
  const canStart = task.status === "Draft" || task.status === "Queued" || task.status === "Paused";
  const canPause = task.status === "Running";
  const canStop =
    task.status === "Running" || task.status === "Paused" || task.status === "Retrying";
  const canRetry = task.status === "Failed";

  return (
    <div className="relative inline-flex items-center gap-1">
      <Button type="button" variant="ghost" size="icon-xs" onClick={onView} title="View detail">
        <Eye className="size-3.5" />
      </Button>
      {canStart ? (
        <Button type="button" variant="ghost" size="icon-xs" onClick={onStart} title="Start">
          <Play className="size-3.5" />
        </Button>
      ) : null}
      {canPause ? (
        <Button type="button" variant="ghost" size="icon-xs" onClick={onPause} title="Pause">
          <Pause className="size-3.5" />
        </Button>
      ) : null}
      {canStop ? (
        <Button type="button" variant="ghost" size="icon-xs" onClick={onStop} title="Stop">
          <Square className="size-3.5" />
        </Button>
      ) : null}
      <Button type="button" variant="ghost" size="icon-xs" onClick={onToggleMenu} title="More">
        <MoreHorizontal className="size-3.5" />
      </Button>
      {isMenuOpen ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40"
            aria-label="Close menu"
            onClick={onCloseMenu}
          />
          <div className="absolute top-full right-0 z-50 mt-1 min-w-[160px] rounded-md border border-border bg-white py-1 shadow-lg">
            {canRetry ? (
              <MenuItem
                icon={RotateCw}
                label="Retry"
                onClick={() => {
                  onRetry();
                  onCloseMenu();
                }}
              />
            ) : null}
            <MenuItem
              icon={Copy}
              label="Clone"
              onClick={() => {
                onClone();
                onCloseMenu();
              }}
            />
            <MenuItem
              icon={Trash2}
              label="Delete"
              destructive
              onClick={() => {
                onDelete();
                onCloseMenu();
              }}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  destructive,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 px-3 py-2 text-left text-[14px] hover:bg-muted",
        destructive ? "text-destructive" : "text-[#551d00]"
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}
