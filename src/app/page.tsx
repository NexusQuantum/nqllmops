"use client";

import Image from "next/image";
import { type ComponentType, useMemo, useState } from "react";
import {
  Bell,
  Boxes,
  BrainCog,
  ChevronUp,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Gauge,
  House,
  ListTodo,
  MessageSquareMore,
  TestTubes,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Table2,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatasetsPage, DatasetsProvider, DocumentsPage, EvalsRagPage, InteractRagPage } from "@/modules/datasets";
import { ExperimentsPage } from "@/modules/experiments";
import { LlmOpsProvider } from "@/modules/llm-ops/context/llm-ops-provider";
import { ModelsPage, ModelRegistryProvider } from "@/modules/model-registry";
import { TasksPage } from "@/modules/tasks";
import { cn } from "@/lib/utils";

type SideNavItem = {
  label: string;
  icon: ComponentType<{ className?: string }>;
};

type AgentModel = {
  name: string;
  uptime: number;
  users: number;
  latency: number;
  speedGain: number;
};

/** Main app navigation — Dashboard first, then operations. */
const mainNav: SideNavItem[] = [
  { label: "Dashboard", icon: House },
  { label: "Experiments", icon: TestTubes },
  { label: "Tasks", icon: ListTodo },
  { label: "Interact", icon: MessageSquareMore },
  { label: "Evals", icon: FlaskConical },
  { label: "Documents", icon: FileText },
  { label: "Notes", icon: NotebookPen },
];

const workspaceNav: SideNavItem[] = [
  { label: "Model Registry", icon: Boxes },
  { label: "Dataset", icon: Database },
  { label: "Tasks Gallery", icon: Table2 },
  { label: "Compute", icon: BrainCog },
];

const models: AgentModel[] = [
  { name: "Customer Service Agents", uptime: 99.31, users: 127, latency: 82, speedGain: 12 },
  { name: "Developer Agents", uptime: 93.82, users: 80, latency: 120, speedGain: 8 },
  { name: "Fraud Detection AI", uptime: 89.14, users: 40, latency: 220, speedGain: 12 },
  { name: "Product Recommender", uptime: 74.58, users: 2, latency: 360, speedGain: 12 },
];

const ui = {
  /** Default body / UI copy */
  body: "text-[14px] leading-5",
  /** Page title */
  title: "text-2xl font-semibold leading-8 tracking-tight",
  /** Subheading under page title */
  subheading: "text-base leading-6 text-[#5d5d5d]",
  /** Section heading (e.g. panel title) */
  section: "text-lg font-semibold leading-7 tracking-tight",
  /** KPI / emphasis numbers in cards */
  metric: "text-2xl font-semibold leading-8 tabular-nums tracking-tight",
  /** Card content title (model name, etc.) */
  cardHeading: "text-base font-semibold leading-6",
} as const;

export default function Home() {
  return (
    <LlmOpsProvider>
      <DatasetsProvider>
        <ModelRegistryProvider>
          <HomeShell />
        </ModelRegistryProvider>
      </DatasetsProvider>
    </LlmOpsProvider>
  );
}

function HomeShell() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [activeTab, setActiveTab] = useState("list-models");
  const [query, setQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const filteredModels = useMemo(
    () =>
      models.filter((model) =>
        model.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [query]
  );

  const isDashboard = activeMenu === "Dashboard";
  const isExperiments = activeMenu === "Experiments";
  const isTasks = activeMenu === "Tasks";
  const isInteract = activeMenu === "Interact";
  const isEvals = activeMenu === "Evals";
  const isDocuments = activeMenu === "Documents";
  const isDataset = activeMenu === "Dataset";
  const isModelRegistry = activeMenu === "Model Registry";

  return (
    <main className={cn("flex h-dvh overflow-hidden bg-white text-[#ff5001]", ui.body)}>
      <div className="flex h-full min-h-0 w-full">
        <aside
          className={cn(
            "flex h-full shrink-0 flex-col border-r border-[#e5e7eb] bg-[#fafafa] shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-[width] duration-200",
            isSidebarOpen ? "w-[214px]" : "w-[70px]"
          )}
        >
          <div className={cn("border-b border-[#e5e7eb] py-3", isSidebarOpen ? "px-4" : "px-3")}>
            <div className={cn("flex h-12 items-center rounded-md", isSidebarOpen ? "gap-2" : "justify-center")}>
              <div className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
                <Image
                  src="/nq-logo.png"
                  alt="NQ"
                  width={32}
                  height={32}
                  className="object-contain p-0.5"
                  priority
                />
              </div>
              {isSidebarOpen ? (
                <div>
                  <p className="text-[14px] leading-none font-medium">Rust</p>
                  <p className="mt-1 text-[14px] leading-none">LLM-OPS</p>
                </div>
              ) : null}
            </div>
          </div>

          <div className={cn("flex-1 space-y-6 py-3", isSidebarOpen ? "px-2" : "px-3")}>
            <nav aria-label="Main">
              {isSidebarOpen ? (
                <p className={cn("px-2 py-1 font-medium text-[#ff5001]/70", ui.body)}>Main</p>
              ) : null}
              <div className="space-y-1">
                {mainNav.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveMenu(item.label)}
                    title={item.label}
                    className={cn(
                      "flex h-9 w-full items-center rounded-md text-left transition-colors",
                      ui.body,
                      isSidebarOpen ? "gap-2 px-2" : "justify-center px-0",
                      activeMenu === item.label
                        ? "border border-border bg-[#f4f4f5] text-[#ff9c6d]"
                        : "text-[#ff5001] hover:bg-[#f4f4f5]"
                    )}
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden />
                    {isSidebarOpen ? <span className="min-w-0 flex-1 truncate">{item.label}</span> : null}
                    {isSidebarOpen && item.label === "Interact" ? (
                      <ChevronUp className="size-4 shrink-0" aria-hidden />
                    ) : null}
                  </button>
                ))}
              </div>
            </nav>

            <nav aria-label="Workspace">
              {isSidebarOpen ? (
                <p className={cn("px-2 py-1 font-medium text-[#ff5001]/70", ui.body)}>Workspace</p>
              ) : null}
              <div className="space-y-1">
                {workspaceNav.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveMenu(item.label)}
                    title={item.label}
                    className={cn(
                      "flex h-9 w-full items-center rounded-md text-left transition-colors",
                      ui.body,
                      isSidebarOpen ? "gap-2 px-2" : "justify-center px-0",
                      activeMenu === item.label
                        ? "border border-border bg-[#f4f4f5] text-[#ff9c6d]"
                        : "text-[#ff5001] hover:bg-[#f4f4f5]"
                    )}
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden />
                    {isSidebarOpen ? <span className="min-w-0 flex-1 truncate">{item.label}</span> : null}
                  </button>
                ))}
              </div>
            </nav>
          </div>

          <div className={cn("p-2", isSidebarOpen ? "" : "px-3")}>
            <div className={cn("flex min-h-12 items-center rounded-md", isSidebarOpen ? "gap-2 px-2" : "justify-center")}>
              <Avatar>
                <AvatarFallback className="bg-[#ffddb8] text-[#7a2900]">AN</AvatarFallback>
              </Avatar>
              {isSidebarOpen ? (
                <>
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate font-semibold", ui.body)}>Admin-NQR</p>
                    <p className={cn("truncate text-[#5d5d5d]", ui.body)}>m@example.com</p>
                  </div>
                  <button type="button" className="shrink-0 text-[#ff5001]" aria-label="Settings">
                    <Settings className="size-4" />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </aside>

        <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="shrink-0 border-b border-[#e5e7eb] bg-[#fafafa] px-4 py-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen((previous) => !previous)}
                  className="grid size-8 place-items-center rounded-md border border-input bg-background"
                  aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                >
                  {isSidebarOpen ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
                </button>
                <div className="relative w-[260px] sm:w-[372px]">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#ff5001]" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search..."
                    className="pl-9"
                  />
                </div>
              </div>
              <button
                type="button"
                className="grid size-9 place-items-center rounded-md text-[#ff5001] hover:bg-[#fff0e8]"
                aria-label="Notifications"
              >
                <Bell className="size-4" />
              </button>
            </div>
          </header>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-white p-4">
            {isTasks ? (
              <TasksPage />
            ) : isExperiments ? (
              <ExperimentsPage />
            ) : isInteract ? (
              <InteractRagPage />
            ) : isEvals ? (
              <EvalsRagPage />
            ) : isDocuments ? (
              <DocumentsPage
                onNavigate={(menu) => setActiveMenu(menu)}
              />
            ) : isDataset ? (
              <DatasetsPage />
            ) : isModelRegistry ? (
              <ModelsPage />
            ) : isDashboard ? (
              <>
                <div className="flex min-w-0 flex-1 gap-3">
                <div className="min-w-0 flex-1 space-y-4">
                  <div className="border-b border-border pb-3">
                    <h1 className={cn("text-[#ff5001]", ui.title)}>Dashboard</h1>
                    <p className={cn("mt-1", ui.subheading)}>
                      Overview of all your workloads and resources
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 xl:grid-cols-4">
                    <Card className="shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="font-medium text-[#ff5001]">Inference Latency</CardTitle>
                          <div className="rounded bg-[#eff6ff] p-1">
                            <Gauge className="size-4 text-[#569cff]" />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <p className={cn("text-[#ff5001]", ui.metric)}>82ms</p>
                        <p className="text-[14px] leading-5 text-[#34c759]">+12ms faster</p>
                        <p className="text-[14px] leading-5 text-[#5d5d5d]">Active Users : 127</p>
                      </CardContent>
                    </Card>

                    <Card className="shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="font-medium text-[#ff5001]">Active Models</CardTitle>
                          <div className="rounded bg-[#fff7e6] p-1">
                            <Database className="size-4 text-[#db9f00]" />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-1.5">
                        <p className={cn("text-[#ff5001]", ui.metric)}>12</p>
                        <p className="text-[14px] leading-5 text-[#5d5d5d]">15.420 API Request</p>
                        <p className="text-[14px] leading-5 text-[#34c759]">+12 this month</p>
                        <button type="button" className="text-left text-[14px] leading-5 font-medium text-[#ff5001] hover:underline">
                          View All
                        </button>
                      </CardContent>
                    </Card>

                    <Card className="shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="font-medium text-[#ff5001]">Cost Summary</CardTitle>
                          <div className="rounded bg-[#f5f3ff] p-1">
                            <span className="text-[14px] font-medium text-[#b66bff]">$</span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <p className={cn("text-[#ff5001]", ui.metric)}>
                          $2.560<span className="text-lg font-semibold text-[#5d5d5d]">/$5.000</span>
                        </p>
                        <Progress value={60} />
                        <p className="text-[14px] leading-5 text-[#5d5d5d]">$94 for yesterday</p>
                        <button type="button" className="text-left text-[14px] leading-5 font-medium text-[#ff5001] hover:underline">
                          View All
                        </button>
                      </CardContent>
                    </Card>

                    <Card className="shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="font-medium text-[#ff5001]">Resource Utilization</CardTitle>
                          <div className="rounded bg-[#ecfdf3] p-1">
                            <Cpu className="size-4 text-[#34c759]" />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <div className="mb-1 flex justify-between text-[14px] leading-5 text-[#5d5d5d]">
                            <span>CPU</span>
                            <span>99.31%</span>
                          </div>
                          <Progress value={99.31} />
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-[14px] leading-5 text-[#5d5d5d]">
                            <span>GPU</span>
                            <span>62.31%</span>
                          </div>
                          <Progress value={62.31} />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Tabs value={activeTab} onValueChange={setActiveTab} className="rounded-lg border border-border">
                    <div className="border-b border-border p-2">
                      <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-[#ffe7d8] p-1">
                        <TabsTrigger value="list-models">List Models</TabsTrigger>
                        <TabsTrigger value="alerts">Alert &amp; Notification</TabsTrigger>
                        <TabsTrigger value="training">Training Models</TabsTrigger>
                        <TabsTrigger value="activity">Recent Activity</TabsTrigger>
                      </TabsList>
                    </div>

                    <TabsContent value="list-models" className="grid grid-cols-1 gap-2 p-2 lg:grid-cols-2">
                      {filteredModels.map((model) => (
                        <Card key={model.name} className="shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
                          <CardHeader className="pb-2">
                            <CardTitle className={cn("text-[#ff5001]", ui.cardHeading)}>{model.name}</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            <p className="text-[14px] leading-5 text-[#5d5d5d]">Uptime</p>
                            <Progress value={model.uptime} />
                            <p className="text-[14px] leading-5 text-[#5d5d5d]">{model.uptime.toFixed(2)}%</p>
                            <p className="text-[14px] leading-5 text-[#5d5d5d]">Active Users : {model.users}</p>
                          </CardContent>
                        </Card>
                      ))}
                      {filteredModels.length === 0 ? (
                        <p className="col-span-full rounded-md border border-dashed border-border p-4 text-[14px] leading-5 text-[#5d5d5d]">
                          No model matched your search.
                        </p>
                      ) : null}
                    </TabsContent>

                    <TabsContent value="alerts" className="p-4 text-[14px] leading-5 text-[#5d5d5d]">
                      Alerts and notification panel is ready for upcoming integration.
                    </TabsContent>
                    <TabsContent value="training" className="p-4 text-[14px] leading-5 text-[#5d5d5d]">
                      Training model queue will appear here.
                    </TabsContent>
                    <TabsContent value="activity" className="p-4 text-[14px] leading-5 text-[#5d5d5d]">
                      Recent activity timeline will appear here.
                    </TabsContent>
                  </Tabs>
                </div>

                <aside className="w-[260px] shrink-0 rounded-lg border border-border">
                  <div className="flex items-center justify-between gap-2 border-b border-border p-4">
                    <h2 className={cn("text-[#ff5001]", ui.section)}>Top Models</h2>
                    <span className="text-[14px] leading-5 text-[#5d5d5d]" aria-hidden>
                      i
                    </span>
                  </div>
                  <div className="space-y-3 p-4">
                    {filteredModels.map((model) => (
                      <div
                        key={`${model.name}-top`}
                        className="space-y-1 border-b border-border pb-3 last:border-none last:pb-0"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[14px] leading-5 font-medium text-[#ff5001]">{model.name}</p>
                          <p className="shrink-0 text-[14px] leading-5 tabular-nums text-[#5d5d5d]">{model.latency}ms</p>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[14px] leading-5 text-[#5d5d5d]">
                          <p>Active Users : {model.users}</p>
                          <p className="text-[#34c759]">+{model.speedGain}ms faster</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </aside>
                </div>
              </>
            ) : (
              <div className="flex min-h-[320px] flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center">
                <h2 className={cn("text-[#ff5001]", ui.title)}>{activeMenu}</h2>
                <p className={cn("mt-2 max-w-md", ui.subheading)}>
                  This section is a placeholder. Wire this route to your {activeMenu} module when ready.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
