"use client";

import {
  Archive,
  GitCompare,
  MoreHorizontal,
  Play,
  Rocket,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { RegistryModel } from "@/modules/model-registry/types";

type ModelDetailToolbarProps = {
  model: RegistryModel;
  onTest: () => void;
  onDeploy: () => void;
  onFineTune: () => void;
  onCompare: () => void;
  onArchive: () => void;
};

export function ModelDetailToolbar({
  model,
  onTest,
  onDeploy,
  onFineTune,
  onCompare,
  onArchive,
}: ModelDetailToolbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const canDeploy = model.deploymentReadiness === "Ready" || model.status === "Available";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" size="sm" onClick={onTest}>
        <Play className="size-4" />
        Test in Playground
      </Button>
      <Button type="button" size="sm" onClick={onDeploy} disabled={!canDeploy}>
        <Rocket className="size-4" />
        Deploy
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={onFineTune}>
        <Sparkles className="size-4" />
        Fine-tune
      </Button>
      <div className="relative">
        <Button type="button" variant="ghost" size="sm" onClick={() => setMenuOpen(!menuOpen)} aria-label="More actions">
          <MoreHorizontal className="size-4" />
        </Button>
        {menuOpen ? (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} aria-hidden />
            <div className="absolute right-0 z-50 mt-1 w-44 rounded-md border border-border bg-white py-1 shadow-lg">
              <button type="button" onClick={() => { onCompare(); setMenuOpen(false); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-[#551d00] hover:bg-[#f4f4f5]">
                <GitCompare className="size-3.5" /> Compare
              </button>
              <button type="button" onClick={() => { onArchive(); setMenuOpen(false); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-[#dc2626] hover:bg-[#f4f4f5]">
                <Archive className="size-3.5" /> Archive
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
