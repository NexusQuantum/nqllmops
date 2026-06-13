"use client";

import { Archive, CheckCircle2, Database, FileWarning } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { datasetUi } from "@/modules/datasets/constants/dataset-ui";
import { formatNumber } from "@/modules/datasets/lib/utils";
import type { Dataset } from "@/modules/datasets/types";
import { cn } from "@/lib/utils";

type DatasetSummaryCardsProps = {
  datasets: Dataset[];
};

export function DatasetSummaryCards({ datasets }: DatasetSummaryCardsProps) {
  const active = datasets.filter((d) => d.validationStatus !== "Archived");
  const ready = active.filter((d) => d.validationStatus === "Ready" || d.validationStatus === "In Use");
  const needsReview = active.filter((d) => d.validationStatus === "Needs Review");
  const totalRows = active.reduce((sum, d) => sum + d.totalRows, 0);

  const cards = [
    {
      title: "Total Datasets",
      value: String(active.length),
      sub: `${datasets.length - active.length} archived`,
      icon: Database,
      iconBg: "bg-[#fff7e6]",
      iconColor: "text-[#db9f00]",
    },
    {
      title: "Ready / In Use",
      value: String(ready.length),
      sub: "Production-ready assets",
      icon: CheckCircle2,
      iconBg: "bg-[#ecfdf3]",
      iconColor: "text-[#34c759]",
    },
    {
      title: "Needs Review",
      value: String(needsReview.length),
      sub: "Requires validation action",
      icon: FileWarning,
      iconBg: "bg-[#fef3c7]",
      iconColor: "text-[#b45309]",
    },
    {
      title: "Total Rows",
      value: formatNumber(totalRows),
      sub: "Across active datasets",
      icon: Archive,
      iconBg: "bg-[#eff6ff]",
      iconColor: "text-[#569cff]",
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
            <p className={cn("text-[#ff5001]", datasetUi.metric)}>{card.value}</p>
            <p className="text-[13px] text-[#5d5d5d]">{card.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
