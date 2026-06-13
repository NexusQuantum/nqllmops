"use client";

import { Search, ExternalLink } from "lucide-react";
import { useState } from "react";

import { BreadcrumbNav } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatasetDetailToolbar } from "@/modules/datasets/components/dataset-detail-toolbar";
import { DatasetStatusBadge } from "@/modules/datasets/components/dataset-status-badge";
import { RagChunksTab } from "@/modules/datasets/components/rag/rag-chunks-tab";
import { RagDocumentsTab } from "@/modules/datasets/components/rag/rag-documents-tab";
import { RagIndexTab } from "@/modules/datasets/components/rag/rag-index-tab";
import {
  DETAIL_TABS,
  datasetUi,
  panelClassName,
  searchFieldClassName,
  tableWrapClassName,
} from "@/modules/datasets/constants/dataset-ui";
import { INVOICE_PREVIEW_ROWS } from "@/modules/datasets/data/preview-rows";
import {
  formatDate,
  formatDateTime,
  formatNumber,
  sourceLabel,
  splitRowCounts,
  splitTotal,
} from "@/modules/datasets/lib/utils";
import type {
  Dataset,
  DatasetSplit,
  HuggingFaceDatasetSource,
  RagIndexConfig,
  SchemaMappingRow,
} from "@/modules/datasets/types";
import { cn } from "@/lib/utils";

type DatasetDetailViewProps = {
  dataset: Dataset;
  onBack: () => void;
  onValidateAgain: () => void;
  onCreateVersion: () => void;
  onArchive: () => void;
  onUseInExperiment: () => void;
  onSaveSplit: (split: DatasetSplit) => void;
  onUpdateMapping: (mapping: SchemaMappingRow[]) => void;
  onSetActiveVersion: (versionId: string) => void;
  onRollback: (versionId: string) => void;
  onUploadRagDocument?: (fileName: string, sizeBytes: number) => void;
  onRemoveRagDocument?: (documentId: string) => void;
  onUpdateRagIndexConfig?: (config: Partial<RagIndexConfig>) => void;
  onReindexRag?: () => Promise<void>;
};

export function DatasetDetailView({
  dataset,
  onBack,
  onValidateAgain,
  onCreateVersion,
  onArchive,
  onUseInExperiment,
  onSaveSplit,
  onUpdateMapping,
  onSetActiveVersion,
  onRollback,
  onUploadRagDocument,
  onRemoveRagDocument,
  onUpdateRagIndexConfig,
  onReindexRag,
}: DatasetDetailViewProps) {
  const isRagKb = dataset.datasetType === "RAG Knowledge Base";
  const [activeTab, setActiveTab] = useState(isRagKb ? "rag-documents" : "overview");
  const [isIndexing, setIsIndexing] = useState(false);
  const [split, setSplit] = useState(dataset.split);
  const [mapping, setMapping] = useState(dataset.schemaMapping);
  const [previewFilter, setPreviewFilter] = useState<"all" | "valid" | "invalid">("all");
  const [previewSearch, setPreviewSearch] = useState("");

  const splitSum = splitTotal(split);
  const splitError = splitSum > 100;
  const splitRemaining = 100 - splitSum;
  const rowCounts = splitRowCounts(dataset.validRows, split);

  const filteredRows = INVOICE_PREVIEW_ROWS.filter((r) => {
    const q = previewSearch.trim().toLowerCase();
    if (previewFilter === "valid" && r.hasIssue) return false;
    if (previewFilter === "invalid" && !r.hasIssue) return false;
    if (!q) return true;
    return Object.values(r).some((v) => String(v).toLowerCase().includes(q));
  });

  return (
    <article className="min-w-0 w-full space-y-3">
      <header className="space-y-2 border-b border-[#e2e8f0] pb-3">
        <BreadcrumbNav
          items={[
            { label: "Dataset Library", onClick: onBack },
            { label: dataset.name },
          ]}
        />
        <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <DatasetStatusBadge status={dataset.validationStatus} />
              <span className="rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#551d00]">
                {dataset.currentVersion}
              </span>
              <h1 className={datasetUi.detailTitle}>{dataset.name}</h1>
            </div>
          </div>
          <DatasetDetailToolbar
            onValidateAgain={onValidateAgain}
            onCreateVersion={onCreateVersion}
            onUseInExperiment={onUseInExperiment}
            onArchive={onArchive}
          />
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-lg border border-[#e2e8f0] bg-[#fafafa] p-1">
          {DETAIL_TABS.filter((tab) => {
            if ("ragOnly" in tab && tab.ragOnly && !isRagKb) return false;
            if (tab.id === "huggingface" && dataset.source !== "Hugging Face") return false;
            return true;
          }).map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="text-[13px]">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {isRagKb && dataset.rag && onUploadRagDocument && onRemoveRagDocument && onReindexRag ? (
          <>
            <TabsContent value="rag-documents" className="mt-4">
              <RagDocumentsTab
                dataset={dataset}
                onUpload={onUploadRagDocument}
                onRemove={onRemoveRagDocument}
                onReindex={() => {
                  setIsIndexing(true);
                  void onReindexRag().finally(() => setIsIndexing(false));
                }}
                isIndexing={isIndexing}
              />
            </TabsContent>
            {onUpdateRagIndexConfig ? (
              <TabsContent value="rag-index" className="mt-4">
                <RagIndexTab
                  dataset={dataset}
                  onSave={onUpdateRagIndexConfig}
                  onReindex={() => {
                    setIsIndexing(true);
                    void onReindexRag().finally(() => setIsIndexing(false));
                  }}
                />
              </TabsContent>
            ) : null}
            <TabsContent value="rag-chunks" className="mt-4">
              <RagChunksTab dataset={dataset} />
            </TabsContent>
          </>
        ) : null}

        {dataset.source === "Hugging Face" && dataset.huggingFaceSource ? (
          <TabsContent value="huggingface" className="mt-4">
            <HuggingFaceSourceTab source={dataset.huggingFaceSource} />
          </TabsContent>
        ) : null}

        <TabsContent value="overview" className="mt-4 space-y-4">
          <MetricGrid
            items={[
              ["Total Rows", formatNumber(dataset.totalRows)],
              ["Valid Rows", formatNumber(dataset.validRows)],
              ["Invalid Rows", formatNumber(dataset.invalidRows)],
              ["Quality Score", `${dataset.validationSummary.dataQualityScore}%`],
              ["PII Detected", String(dataset.validationSummary.piiDetected)],
              ["Duplicates", formatNumber(dataset.validationSummary.duplicateRows)],
              ["Version", dataset.currentVersion],
              ["Usage Count", String(dataset.usageCount)],
            ]}
          />
          <CardSection title="Metadata">
            <MetaGrid
              rows={[
                ["Dataset Type", dataset.datasetType],
                ["Source", sourceLabel(dataset.source)],
                ["Format", dataset.format],
                ["Access Level", dataset.accessLevel],
                ["Owner", dataset.owner],
                ["Created", formatDate(dataset.createdAt)],
                ["Last Updated", formatDateTime(dataset.lastUpdated)],
                ["Tags", dataset.tags.join(", ") || "—"],
                ["Description", dataset.description],
              ]}
            />
          </CardSection>
          <CardSection title="Dataset Readiness">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  ["Fine-tuning", dataset.readiness.fineTuning],
                  ["Evaluation", dataset.readiness.evaluation],
                  ["RAG Knowledge Base", dataset.readiness.ragKnowledgeBase],
                  ["Prompt Testing", dataset.readiness.promptTesting],
                  ["Agent Benchmark", dataset.readiness.agentBenchmark],
                ] as const
              ).map(([label, level]) => (
                <ReadinessBadge key={label} label={label} level={level} />
              ))}
            </div>
          </CardSection>
        </TabsContent>

        <TabsContent value="preview" className="mt-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#ff5001]/70" />
              <Input
                value={previewSearch}
                onChange={(e) => setPreviewSearch(e.target.value)}
                placeholder="Search rows..."
                className={searchFieldClassName}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "valid", "invalid"] as const).map((f) => (
                <Button
                  key={f}
                  type="button"
                  size="sm"
                  variant={previewFilter === f ? "default" : "outline"}
                  className="h-8"
                  onClick={() => setPreviewFilter(f)}
                >
                  {f === "all" ? "All rows" : f === "valid" ? "Valid only" : "Invalid only"}
                </Button>
              ))}
            </div>
          </div>
          <PreviewTable rows={filteredRows} />
        </TabsContent>

        <TabsContent value="schema" className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" className="h-8" onClick={() => onUpdateMapping(mapping)}>
              Save Mapping
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8"
              onClick={() => setMapping(dataset.schemaMapping)}
            >
              Auto Map Again
            </Button>
          </div>
          <SchemaTable mapping={mapping} />
        </TabsContent>

        <TabsContent value="validation" className="mt-4 space-y-4">
          <MetricGrid
            items={[
              ["Quality Score", `${dataset.validationSummary.dataQualityScore}%`],
              ["Missing Value", String(dataset.validationSummary.missingValues)],
              ["Duplicate", String(dataset.validationSummary.duplicateRows)],
              ["Invalid Format", "12"],
              ["PII Detected", String(dataset.validationSummary.piiDetected)],
              ["Toxic Content", String(dataset.validationSummary.toxicContent)],
              ["Schema Mismatch", "3"],
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline">
              Fix Issues
            </Button>
            <Button type="button" size="sm" variant="outline">
              Create Cleaned Version
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={onValidateAgain}>
              Re-run Validation
            </Button>
            <Button type="button" size="sm" variant="outline">
              Download Issue Report
            </Button>
          </div>
          <IssuesTable issues={dataset.issues} />
        </TabsContent>

        <TabsContent value="versions" className="mt-4">
          <div className={tableWrapClassName}>
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
                <tr>
                  <th className="p-2">Version</th>
                  <th className="p-2">Changes</th>
                  <th className="p-2">Rows</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Quality</th>
                  <th className="p-2">Created By</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dataset.versions.map((v) => (
                  <tr key={v.id} className="border-t border-border">
                    <td className="p-2 font-medium">
                      {v.version}
                      {v.isActive ? (
                        <span className="ml-1 text-[11px] text-[#34c759]">(active)</span>
                      ) : null}
                    </td>
                    <td className="p-2">{v.changes}</td>
                    <td className="p-2 tabular-nums">{formatNumber(v.rows)}</td>
                    <td className="p-2">
                      <DatasetStatusBadge status={v.validationStatus} />
                    </td>
                    <td className="p-2">{v.qualityScore}%</td>
                    <td className="p-2">{v.createdBy}</td>
                    <td className="p-2">{formatDate(v.createdAt)}</td>
                    <td className="p-2">
                      <div className="flex flex-wrap gap-1">
                        <Button type="button" size="xs" variant="ghost">
                          View
                        </Button>
                        <Button type="button" size="xs" variant="ghost">
                          Compare
                        </Button>
                        {!v.isActive ? (
                          <>
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              onClick={() => onRollback(v.id)}
                            >
                              Rollback
                            </Button>
                            <Button
                              type="button"
                              size="xs"
                              onClick={() => onSetActiveVersion(v.id)}
                            >
                              Set Active
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="split" className="mt-4 space-y-4">
          <div className={cn(panelClassName, "p-4")}>
            <p className="text-[13px] text-[#5d5d5d]">
              Total rows:{" "}
              <strong className="font-semibold text-[#551d00]">
                {formatNumber(dataset.validRows)}
              </strong>
            </p>
            {(["training", "validation", "testing", "evaluation"] as const).map((key) => (
              <div key={key} className="mt-4 space-y-2">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium capitalize text-[#551d00]">{key}</span>
                  <span className="tabular-nums text-[#5d5d5d]">
                    {split[key]}% · {formatNumber(rowCounts[key])} rows
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={split[key]}
                  onChange={(e) =>
                    setSplit((s) => ({ ...s, [key]: Number(e.target.value) }))
                  }
                  className="h-1.5 w-full accent-[#ff5001]"
                />
                <Progress value={split[key]} className="h-1" />
              </div>
            ))}
          </div>
          {splitError ? (
            <p className="text-[13px] text-[#dc2626]">
              Total split exceeds 100%. Reduce percentages to save.
            </p>
          ) : splitRemaining > 0 ? (
            <p className="text-[13px] text-[#5d5d5d]">
              Remaining: {splitRemaining}% unallocated
            </p>
          ) : (
            <p className="text-[13px] text-[#34c759]">Split totals 100%</p>
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              disabled={splitError}
              onClick={() => onSaveSplit(split)}
            >
              Save Split
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSplit({ training: 80, validation: 10, testing: 10, evaluation: 0 })}
            >
              Reset Split
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="usage" className="mt-4">
          <div className="relative space-y-4 border-l-2 border-[#ff5001]/20 pl-6">
            {dataset.usage.length === 0 ? (
              <p className="text-[14px] text-[#5d5d5d]">No usage recorded yet.</p>
            ) : (
              dataset.usage.map((item) => (
                <div key={item.id} className="relative">
                  <span className="absolute -left-[31px] top-2 size-3 rounded-full border-2 border-[#ff5001] bg-white" />
                  <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-[#ff5001]/80">
                      {item.category}
                    </p>
                    <p className="mt-1 font-semibold text-[#551d00]">{item.title}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#5d5d5d]">
                      <span>Status: {item.status}</span>
                      <span>Version: {item.datasetVersion}</span>
                      <span>Since: {formatDate(item.usedSince)}</span>
                      {item.result ? <span>{item.result}</span> : null}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <div className="space-y-3">
            {dataset.activityLog.map((log) => (
              <div
                key={log.id}
                className="flex gap-4 border-b border-border pb-3 last:border-0"
              >
                <time className="w-36 shrink-0 text-[12px] text-[#5d5d5d]">
                  {formatDateTime(log.timestamp)}
                </time>
                <div>
                  <p className="text-[13px] font-medium text-[#551d00]">
                    {log.actor} — {log.activity}
                  </p>
                  <p className="text-[13px] text-[#5d5d5d]">{log.description}</p>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </article>
  );
}

function MetricGrid({ items }: { items: [string, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className={cn(panelClassName, "px-3 py-2.5")}>
          <p className="text-[10px] font-medium tracking-wide text-[#a1a1aa] uppercase">
            {label}
          </p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-[#ff5001]">{value}</p>
        </div>
      ))}
    </div>
  );
}

function CardSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={cn(panelClassName, "p-4")}>
      <h3 className="mb-3 text-[14px] font-semibold text-[#ff5001]">{title}</h3>
      {children}
    </div>
  );
}

function MetaGrid({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-2 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="text-[13px]">
          <dt className="text-[#5d5d5d]">{k}</dt>
          <dd className="font-medium text-[#551d00]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ReadinessBadge({
  label,
  level,
}: {
  label: string;
  level: "Ready" | "Need Review" | "Not Configured";
}) {
  const styles = {
    Ready: "bg-[#ecfdf3] text-[#15803d]",
    "Need Review": "bg-[#fef3c7] text-[#b45309]",
    "Not Configured": "bg-[#f4f4f5] text-[#71717a]",
  };
  return (
    <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
      <span className="text-[13px] text-[#551d00]">{label}</span>
      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", styles[level])}>
        {level}
      </span>
    </div>
  );
}

function PreviewTable({
  rows,
}: {
  rows: typeof INVOICE_PREVIEW_ROWS;
}) {
  return (
    <div className={tableWrapClassName}>
      <table className="w-full text-left text-[13px]">
        <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
          <tr>
            <th className="w-8 p-2" />
            <th className="p-2">instruction</th>
            <th className="p-2">input</th>
            <th className="p-2">expected_output</th>
            <th className="p-2">category</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={cn("border-t border-border", row.hasIssue && "bg-[#fef2f2]/40")}
            >
              <td className="p-2">
                {row.hasIssue ? (
                  <span className="text-[#dc2626]" title="Has issue">
                    ⚠
                  </span>
                ) : null}
              </td>
              <td className="max-w-[180px] truncate p-2">{row.instruction || "—"}</td>
              <td className="max-w-[180px] truncate p-2">{row.input}</td>
              <td className="p-2">{row.expected_output}</td>
              <td className="p-2">{row.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SchemaTable({ mapping }: { mapping: SchemaMappingRow[] }) {
  return (
    <div className={tableWrapClassName}>
      <table className="w-full text-left text-[13px]">
        <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
          <tr>
            <th className="p-2">Dataset Column</th>
            <th className="p-2">Standard Field</th>
            <th className="p-2">Required</th>
            <th className="p-2">Data Type</th>
            <th className="p-2">Example</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {mapping.map((row, idx) => (
            <tr key={row.id} className="border-t border-border">
              <td className="p-2">{row.datasetColumn}</td>
              <td className="p-2">{row.standardField || "—"}</td>
              <td className="p-2">{row.required ? "Yes" : "No"}</td>
              <td className="p-2">{row.dataType}</td>
              <td className="max-w-[140px] truncate p-2">{row.exampleValue}</td>
              <td className="p-2">{row.mappingStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function IssuesTable({
  issues,
}: {
  issues: Dataset["issues"];
}) {
  return (
    <div className={tableWrapClassName}>
      <table className="w-full text-left text-[13px]">
        <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
          <tr>
            <th className="p-2">Row</th>
            <th className="p-2">Issue Type</th>
            <th className="p-2">Column</th>
            <th className="p-2">Description</th>
            <th className="p-2">Severity</th>
            <th className="p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => (
            <tr key={issue.id} className="border-t border-border">
              <td className="p-2">{issue.rowNumber}</td>
              <td className="p-2">{issue.issueType}</td>
              <td className="p-2">{issue.column}</td>
              <td className="p-2">{issue.description}</td>
              <td className="p-2">{issue.severity}</td>
              <td className="p-2">{issue.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HuggingFaceSourceTab({ source }: { source: HuggingFaceDatasetSource }) {
  return (
    <CardSection title="Hugging Face load_dataset parameters">
      <MetaGrid
        rows={[
          ["path (repo_id)", source.repoId],
          ["name (config)", source.config],
          ["split", source.split],
          ["revision", source.revision],
          ["streaming", source.streaming ? "true" : "false"],
          ["trust_remote_code", source.trustRemoteCode ? "true" : "false"],
          ["Import Mode", source.importMode],
          ["License", source.license],
          ["Task Categories", source.taskCategories.join(", ")],
        ]}
      />
      <a
        href={source.repoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-1 text-[13px] text-[#ff5001] hover:underline"
      >
        Open on Hugging Face
        <ExternalLink className="size-3.5" />
      </a>
    </CardSection>
  );
}
