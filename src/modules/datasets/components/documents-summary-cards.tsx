"use client";

import { BookOpen, CheckCircle2, FileStack, FolderKanban } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { documentsUi } from "@/modules/datasets/constants/documents-ui";
import type { DocumentsSummary } from "@/modules/datasets/lib/documents-utils";
import { formatNumber } from "@/modules/datasets/lib/utils";
import { cn } from "@/lib/utils";

type DocumentsSummaryCardsProps = {
  summary: DocumentsSummary;
};

export function DocumentsSummaryCards({ summary }: DocumentsSummaryCardsProps) {
  const cards = [
    {
      title: "Knowledge Bases",
      value: String(summary.knowledgeBaseCount),
      sub: `${summary.readyCount} ready for Q&A`,
      icon: FolderKanban,
      iconBg: "bg-[#fff7e6]",
      iconColor: "text-[#db9f00]",
    },
    {
      title: "Documents",
      value: String(summary.documentCount),
      sub: "Source files uploaded",
      icon: FileStack,
      iconBg: "bg-[#eff6ff]",
      iconColor: "text-[#569cff]",
    },
    {
      title: "Passages",
      value: formatNumber(summary.passageCount),
      sub: "Indexed for search",
      icon: BookOpen,
      iconBg: "bg-[#f5f3ff]",
      iconColor: "text-[#8b5cf6]",
    },
    {
      title: "Needs Indexing",
      value: String(summary.needsIndexCount),
      sub: "Knowledge bases to update",
      icon: CheckCircle2,
      iconBg: "bg-[#fef3c7]",
      iconColor: "text-[#b45309]",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title} className="border-[#e2e8f0] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-[14px] font-medium text-[#ff5001]">{card.title}</CardTitle>
              <div className={cn("rounded p-1", card.iconBg)}>
                <card.icon className={cn("size-4", card.iconColor)} />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className={cn("text-[#ff5001]", documentsUi.metric)}>{card.value}</p>
            <p className="text-[13px] text-[#5d5d5d]">{card.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
