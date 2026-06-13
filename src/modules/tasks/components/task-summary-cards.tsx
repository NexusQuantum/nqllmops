import {
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  ListOrdered,
  PlayCircle,
  XCircle,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { taskUi } from "@/modules/tasks/constants/task-ui";
import { activeGpuUsage, averageDurationMs, formatDuration } from "@/modules/tasks/lib/utils";
import type { AITask } from "@/modules/tasks/types";
import { cn } from "@/lib/utils";

type TaskSummaryCardsProps = {
  tasks: AITask[];
};

export function TaskSummaryCards({ tasks }: TaskSummaryCardsProps) {
  const total = tasks.length;
  const running = tasks.filter((t) => t.status === "Running" || t.status === "Retrying").length;
  const queued = tasks.filter((t) => t.status === "Queued").length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const failed = tasks.filter((t) => t.status === "Failed").length;
  const avgDuration = formatDuration(averageDurationMs(tasks));
  const gpuUsage = activeGpuUsage(tasks);

  const cards = [
    { label: "Total Tasks", value: String(total), icon: Layers, tint: "bg-[#fff0e8] text-[#ff5001]" },
    { label: "Running", value: String(running), icon: PlayCircle, tint: "bg-[#fff7e6] text-[#b45309]" },
    { label: "Queued", value: String(queued), icon: ListOrdered, tint: "bg-[#eff6ff] text-[#2563eb]" },
    { label: "Completed", value: String(completed), icon: CheckCircle2, tint: "bg-[#ecfdf3] text-[#15803d]" },
    { label: "Failed", value: String(failed), icon: XCircle, tint: "bg-[#fef2f2] text-[#dc2626]" },
    { label: "Avg Duration", value: avgDuration, icon: Clock, tint: "bg-[#f5f3ff] text-[#7c3aed]" },
    { label: "Active GPU", value: `${gpuUsage}%`, icon: Cpu, tint: "bg-[#ecfdf3] text-[#34c759]" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-7">
      {cards.map((card) => (
        <Card key={card.label} className="shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <CardHeader className="pb-1">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-[13px] font-medium text-[#5d5d5d]">{card.label}</CardTitle>
              <div className={cn("rounded p-1", card.tint)}>
                <card.icon className="size-4" aria-hidden />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <p className={cn("text-[#ff5001]", taskUi.metric)}>{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
