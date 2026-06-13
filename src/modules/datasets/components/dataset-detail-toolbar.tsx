"use client";

import { Archive, GitBranch, MoreHorizontal, Play, RefreshCw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DatasetDetailToolbarProps = {
  onValidateAgain: () => void;
  onCreateVersion: () => void;
  onUseInExperiment: () => void;
  onArchive: () => void;
};

export function DatasetDetailToolbar({
  onValidateAgain,
  onCreateVersion,
  onUseInExperiment,
  onArchive,
}: DatasetDetailToolbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 gap-1.5 border-[#e2e8f0] bg-white"
        onClick={onValidateAgain}
      >
        <RefreshCw className="size-3.5" />
        Validate Again
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 gap-1.5 border-[#e2e8f0] bg-white"
        onClick={onCreateVersion}
      >
        <GitBranch className="size-3.5" />
        New Version
      </Button>
      <Button type="button" size="sm" className="h-8 gap-1.5" onClick={onUseInExperiment}>
        <Play className="size-3.5" />
        Use in Experiment
      </Button>
      <div className="relative">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 w-8 border-[#e2e8f0] bg-white px-0"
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
            <ul className="absolute top-full right-0 z-50 mt-1 min-w-[148px] list-none rounded-lg border border-[#e8e8e8] bg-white py-1 shadow-lg">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onArchive();
                    setMenuOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-[#551d00] hover:bg-[#fafafa]"
                  )}
                >
                  <Archive className="size-3.5 opacity-70" />
                  Archive
                </button>
              </li>
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}
