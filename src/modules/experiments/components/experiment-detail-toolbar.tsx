"use client";

import {
  Archive,
  Copy,
  History,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Experiment } from "@/modules/experiments/types";

type ExperimentDetailToolbarProps = {
  experiment: Experiment;
  activityCount: number;
  onActivity: () => void;
  onEdit: () => void;
  onClone: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onChangeStatus: (status: Experiment["status"]) => void;
  onCreateTask: () => void;
};

export function ExperimentDetailToolbar({
  experiment,
  activityCount,
  onActivity,
  onEdit,
  onClone,
  onArchive,
  onDelete,
  onChangeStatus,
  onCreateTask,
}: ExperimentDetailToolbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5" onClick={onActivity}>
        <History className="size-3.5" />
        Activity
        {activityCount > 0 ? (
          <span className="rounded-full bg-[#fff0e8] px-1.5 text-[11px] font-semibold tabular-nums text-[#ff5001]">
            {activityCount}
          </span>
        ) : null}
      </Button>
      <Button type="button" size="sm" className="h-8 gap-1.5" onClick={onCreateTask}>
        <Plus className="size-3.5" />
        Create Task
      </Button>
      <div className="relative">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 w-8 px-0"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="More actions"
        >
          <MoreHorizontal className="size-4" />
        </Button>
        {menuOpen ? (
          <>
            <button
              type="button"
              className="fixed inset-0 z-40"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            />
            <ul className="absolute top-full right-0 z-50 mt-1 min-w-[168px] list-none rounded-lg border border-[#e8e8e8] bg-white py-1 shadow-lg">
              <MenuRow icon={Pencil} label="Edit" onClick={() => { onEdit(); setMenuOpen(false); }} />
              <MenuRow icon={Copy} label="Clone" onClick={() => { onClone(); setMenuOpen(false); }} />
              <MenuRow icon={Archive} label="Archive" onClick={() => { onArchive(); setMenuOpen(false); }} />
              <li className="border-t border-[#f0f0f0] px-3 py-2">
                <label className="mb-1 block text-[11px] font-medium text-[#a1a1aa]">Status</label>
                <select
                  className="h-7 w-full rounded-md border border-input bg-background px-2 text-[12px]"
                  value={experiment.status}
                  onChange={(e) => {
                    onChangeStatus(e.target.value as Experiment["status"]);
                    setMenuOpen(false);
                  }}
                >
                  {["Draft", "Active", "Running", "Completed", "Failed", "Archived"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </li>
              <MenuRow
                icon={Trash2}
                label="Delete"
                destructive
                onClick={() => { onDelete(); setMenuOpen(false); }}
              />
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}

function MenuRow({
  icon: Icon,
  label,
  onClick,
  destructive,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] hover:bg-[#fafafa]",
          destructive ? "text-destructive" : "text-[#551d00]"
        )}
      >
        <Icon className="size-3.5 opacity-70" />
        {label}
      </button>
    </li>
  );
}
