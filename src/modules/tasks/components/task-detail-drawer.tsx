"use client";

import {
  Copy,
  Download,
  Pause,
  Play,
  RotateCw,
  Square,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { taskUi } from "@/modules/tasks/constants/task-ui";
import { formatDateTime, formatDuration } from "@/modules/tasks/lib/utils";
import type { AITask, TaskTimelineStep } from "@/modules/tasks/types";
import { cn } from "@/lib/utils";

import { TaskStatusBadge } from "./task-status-badge";

type TaskDetailDrawerProps = {
  task: AITask | null;
  onClose: () => void;
  onStart: (id: string) => void;
  onPause: (id: string) => void;
  onStop: (id: string) => void;
  onRetry: (id: string) => void;
  onClone: (id: string) => void;
  onDelete: (id: string) => void;
};

export function TaskDetailDrawer({
  task,
  onClose,
  onStart,
  onPause,
  onStop,
  onRetry,
  onClone,
  onDelete,
}: TaskDetailDrawerProps) {
  if (!task) return null;

  const canStart = task.status === "Draft" || task.status === "Queued" || task.status === "Paused";
  const canPause = task.status === "Running";
  const canStop =
    task.status === "Running" || task.status === "Paused" || task.status === "Retrying";
  const canRetry = task.status === "Failed";
  const hp = task.hyperparameters;
  const ru = task.resourceUsage;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-50 bg-black/40"
        aria-label="Close task detail"
        onClick={onClose}
      />
      <aside
        className="fixed top-0 right-0 z-50 flex h-full w-full max-w-2xl flex-col border-l border-border bg-white shadow-xl"
        role="dialog"
        aria-labelledby="task-detail-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <TaskStatusBadge status={task.status} />
              <span className="rounded bg-[#fff0e8] px-2 py-0.5 text-[12px] font-medium text-[#ff5001]">
                {task.type}
              </span>
            </div>
            <h2 id="task-detail-title" className="truncate text-xl font-semibold text-[#ff5001]">
              {task.name}
            </h2>
            <p className="text-[14px] text-[#5d5d5d]">{task.experimentName}</p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-border px-5 py-3">
          {canStart ? (
            <Button type="button" size="sm" onClick={() => onStart(task.id)}>
              <Play className="size-3.5" /> Start
            </Button>
          ) : null}
          {canPause ? (
            <Button type="button" size="sm" variant="outline" onClick={() => onPause(task.id)}>
              <Pause className="size-3.5" /> Pause
            </Button>
          ) : null}
          {canStop ? (
            <Button type="button" size="sm" variant="outline" onClick={() => onStop(task.id)}>
              <Square className="size-3.5" /> Stop
            </Button>
          ) : null}
          {canRetry ? (
            <Button type="button" size="sm" variant="outline" onClick={() => onRetry(task.id)}>
              <RotateCw className="size-3.5" /> Retry
            </Button>
          ) : null}
          <Button type="button" size="sm" variant="ghost" onClick={() => onClone(task.id)}>
            <Copy className="size-3.5" /> Clone
          </Button>
          <Button
            type="button"
            size="sm"
            variant="destructive"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 className="size-3.5" /> Delete
          </Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <Section title="Task Overview">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[14px]">
              <Meta label="Experiment" value={task.experimentName} full />
              <Meta label="Owner" value={task.owner} />
              <Meta label="Priority" value={task.priority} />
              <Meta label="Created" value={formatDateTime(task.createdAt)} />
              <Meta label="Started" value={formatDateTime(task.startedAt)} />
              <Meta label="Finished" value={formatDateTime(task.finishedAt)} />
              <Meta label="Duration" value={formatDuration(task.durationMs)} />
            </dl>
            {task.status === "Running" || task.status === "Retrying" ? (
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[13px] text-[#5d5d5d]">
                  <span>Progress</span>
                  <span className="tabular-nums">{task.progress}%</span>
                </div>
                <Progress value={task.progress} />
              </div>
            ) : null}
          </Section>

          <Section title="Configuration">
            <dl className="grid grid-cols-1 gap-2 text-[14px] sm:grid-cols-2">
              <Meta label="Base Model" value={task.baseModel} full />
              <Meta label="Dataset" value={task.dataset} full />
              <Meta label="Processing engine" value={task.engine} />
              <Meta label="Runtime" value={task.runtime} />
              <Meta label="Compute Target" value={task.computeTarget} />
              <Meta label="GPU Required" value={String(task.gpuRequired)} />
            </dl>
            <div className="mt-3 rounded-md border border-border bg-[#fafafa] p-3 text-[13px]">
              <p className="mb-2 font-medium text-[#ff5001]">Hyperparameters</p>
              <div className="grid grid-cols-2 gap-2 text-[#5d5d5d]">
                <span>Epochs: {hp.epochs}</span>
                <span>Batch: {hp.batchSize}</span>
                <span>LR: {hp.learningRate}</span>
                <span>Max tokens: {hp.maxToken}</span>
                <span>Temperature: {hp.temperature}</span>
                <span>Checkpoint: {hp.enableCheckpoint ? "On" : "Off"}</span>
                <span className="col-span-2">
                  Eval after run: {hp.enableEvaluationAfterRun ? "Enabled" : "Disabled"}
                </span>
              </div>
            </div>
          </Section>

          <Section title="Execution Timeline">
            <Timeline steps={task.timeline} status={task.status} />
          </Section>

          <Section title="Resource Usage">
            <div className="grid grid-cols-2 gap-3">
              <ResourceBar label="GPU" value={ru.gpu} />
              <ResourceBar label="VRAM" value={ru.vram} />
              <ResourceBar label="CPU" value={ru.cpu} />
              <ResourceBar label="Memory" value={ru.memory} />
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-[14px] text-[#5d5d5d]">
              <span>Tokens: {ru.tokensProcessed.toLocaleString()}</span>
              <span>Est. cost: ${ru.estimatedCost.toFixed(2)}</span>
            </div>
          </Section>

          <Section title="Logs">
            <div className="max-h-48 overflow-y-auto rounded-md bg-[#1a1a1a] p-3 font-mono text-[12px] leading-5 text-[#e4e4e7]">
              {task.logs.length === 0 ? (
                <p className="text-[#71717a]">No logs yet.</p>
              ) : (
                task.logs.map((log, i) => (
                  <p key={`${log.time}-${i}`}>
                    <span className="text-[#a1a1aa]">[{log.time}]</span> {log.message}
                  </p>
                ))
              )}
            </div>
          </Section>

          <Section title="Output / Artifacts">
            {task.artifacts.length === 0 ? (
              <p className="text-[14px] text-[#5d5d5d]">
                No artifacts yet. Outputs appear when the task completes.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {task.artifacts.map((artifact) => (
                  <Card key={artifact.id} className="shadow-sm">
                    <CardHeader className="pb-1">
                      <CardTitle className="text-[14px] font-medium text-[#ff5001]">
                        {artifact.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between pt-0">
                      <div className="text-[12px] text-[#5d5d5d]">
                        <p>{artifact.type}</p>
                        <p>{artifact.size}</p>
                      </div>
                      <Button type="button" variant="outline" size="xs">
                        <Download className="size-3" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </Section>
        </div>
      </aside>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className={cn("mb-3 text-[#ff5001]", taskUi.section)}>{title}</h3>
      {children}
    </section>
  );
}

function Meta({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : undefined}>
      <dt className="text-[12px] font-medium uppercase tracking-wide text-[#5d5d5d]">
        {label}
      </dt>
      <dd className="mt-0.5 text-[#551d00]">{value}</dd>
    </div>
  );
}

function ResourceBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[13px] text-[#5d5d5d]">
        <span>{label}</span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}

function Timeline({
  steps,
  status,
}: {
  steps: TaskTimelineStep[];
  status: AITask["status"];
}) {
  return (
    <ol className="space-y-0">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const stepStatus =
          step.id === "completed" && status === "Failed"
            ? "failed"
            : step.id === "completed" && status === "Cancelled"
              ? "failed"
              : step.status;

        return (
          <li key={step.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold",
                  stepStatus === "completed" && "bg-[#ecfdf3] text-[#15803d]",
                  stepStatus === "active" && "bg-[#fff7e6] text-[#b45309] ring-2 ring-[#f59e0b]/30",
                  stepStatus === "failed" && "bg-[#fef2f2] text-[#dc2626]",
                  stepStatus === "pending" && "bg-[#f4f4f5] text-[#a1a1aa]",
                  stepStatus === "skipped" && "bg-[#f4f4f5] text-[#d4d4d8]"
                )}
              >
                {stepStatus === "completed" ? "✓" : stepStatus === "failed" ? "!" : index + 1}
              </span>
              {!isLast ? <span className="my-1 w-px flex-1 bg-border min-h-[20px]" /> : null}
            </div>
            <div className="pb-4">
              <p className="text-[14px] font-medium text-[#551d00]">{step.label}</p>
              {step.timestamp ? (
                <p className="text-[12px] text-[#5d5d5d]">{step.timestamp}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
