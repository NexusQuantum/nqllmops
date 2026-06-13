"use client";

import {
  Archive,
  Eye,
  GitCompare,
  MoreHorizontal,
  Play,
  Rocket,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  ModelAccessBadge,
  ModelCompatibilityBadge,
  ModelProviderBadge,
  ModelStatusBadge,
} from "@/modules/model-registry/components/model-badges";
import { formatRelativeTime } from "@/modules/model-registry/lib/utils";
import type { RegistryModel } from "@/modules/model-registry/types";
import { cn } from "@/lib/utils";

type ModelTableProps = {
  models: RegistryModel[];
  onView: (id: string) => void;
  onTest: (id: string) => void;
  onDeploy: (id: string) => void;
  onFineTune: (id: string) => void;
  onCompare: (id: string) => void;
  onArchive: (id: string) => void;
};

export function ModelTable({
  models,
  onView,
  onTest,
  onDeploy,
  onFineTune,
  onCompare,
  onArchive,
}: ModelTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-[#fafafa] text-[12px] font-medium uppercase tracking-wide text-[#5d5d5d]">
              <th className="px-3 py-2.5">Model Name</th>
              <th className="px-3 py-2.5">Provider</th>
              <th className="px-3 py-2.5">Task</th>
              <th className="px-3 py-2.5">Size</th>
              <th className="px-3 py-2.5">Format</th>
              <th className="px-3 py-2.5">License</th>
              <th className="px-3 py-2.5">Access</th>
              <th className="px-3 py-2.5">Compatibility</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Last Updated</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {models.map((model) => (
              <tr key={model.id} className="border-b border-border text-[13px] hover:bg-[#fafafa]/80">
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onView(model.id)}
                    className="text-left font-medium text-[#ff5001] hover:underline"
                  >
                    {model.modelName}
                  </button>
                  {model.repoId ? (
                    <p className="mt-0.5 truncate text-[11px] text-[#a1a1aa]">{model.repoId}</p>
                  ) : null}
                </td>
                <td className="px-3 py-3">
                  <ModelProviderBadge provider={model.provider} />
                </td>
                <td className="px-3 py-3 text-[#551d00]">{model.task}</td>
                <td className="px-3 py-3 tabular-nums text-[#551d00]">{model.parameterSize}</td>
                <td className="px-3 py-3 text-[#551d00]">{model.modelFormat}</td>
                <td className="px-3 py-3 text-[#551d00]">{model.license}</td>
                <td className="px-3 py-3">
                  <ModelAccessBadge access={model.accessType} />
                </td>
                <td className="px-3 py-3">
                  <ModelCompatibilityBadge status={model.compatibilityStatus} />
                </td>
                <td className="px-3 py-3">
                  <ModelStatusBadge status={model.status} />
                </td>
                <td className="px-3 py-3 text-[#5d5d5d]">{formatRelativeTime(model.updatedAt)}</td>
                <td className="relative px-3 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button type="button" variant="ghost" size="sm" onClick={() => onView(model.id)} title="View Detail">
                      <Eye className="size-4" />
                    </Button>
                    <div className="relative">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setOpenMenuId(openMenuId === model.id ? null : model.id)}
                        aria-label="More actions"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                      {openMenuId === model.id ? (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setOpenMenuId(null)} aria-hidden />
                          <div className="absolute right-0 z-50 mt-1 w-48 rounded-md border border-border bg-white py-1 shadow-lg">
                            <ActionItem icon={Play} label="Test in Playground" onClick={() => { onTest(model.id); setOpenMenuId(null); }} />
                            <ActionItem icon={Rocket} label="Deploy" onClick={() => { onDeploy(model.id); setOpenMenuId(null); }} />
                            <ActionItem icon={Sparkles} label="Fine-tune" onClick={() => { onFineTune(model.id); setOpenMenuId(null); }} />
                            <ActionItem icon={GitCompare} label="Compare" onClick={() => { onCompare(model.id); setOpenMenuId(null); }} />
                            <ActionItem icon={Archive} label="Archive" onClick={() => { onArchive(model.id); setOpenMenuId(null); }} destructive />
                          </div>
                        </>
                      ) : null}
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ActionItem({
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
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] hover:bg-[#f4f4f5]",
        destructive ? "text-[#dc2626]" : "text-[#551d00]"
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}
