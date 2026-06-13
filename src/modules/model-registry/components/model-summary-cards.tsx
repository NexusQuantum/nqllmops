"use client";

import { Boxes, CheckCircle2, Eye, Rocket } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { modelRegistryUi } from "@/modules/model-registry/constants/model-registry-ui";
import { cn } from "@/lib/utils";

type ModelSummaryCardsProps = {
  stats: {
    total: number;
    readyToDeploy: number;
    needReview: number;
    inProduction: number;
  };
};

export function ModelSummaryCards({ stats }: ModelSummaryCardsProps) {
  const cards = [
    { label: "Total Models", value: stats.total, icon: Boxes, iconBg: "bg-[#fff7e6]", iconColor: "text-[#db9f00]" },
    { label: "Ready to Deploy", value: stats.readyToDeploy, icon: CheckCircle2, iconBg: "bg-[#ecfdf3]", iconColor: "text-[#34c759]" },
    { label: "Need Review", value: stats.needReview, icon: Eye, iconBg: "bg-[#fef3c7]", iconColor: "text-[#f59e0b]" },
    { label: "Running in Production", value: stats.inProduction, icon: Rocket, iconBg: "bg-[#eff6ff]", iconColor: "text-[#569cff]" },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="font-medium text-[#ff5001]">{card.label}</CardTitle>
              <div className={cn("rounded p-1", card.iconBg)}>
                <card.icon className={cn("size-4", card.iconColor)} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className={cn("text-[#ff5001]", modelRegistryUi.metric)}>{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
