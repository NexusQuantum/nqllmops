"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  HF_IMPORT_STEPS,
  HF_IMPORT_VALIDATION_CHECKS,
  datasetUi,
  panelClassName,
  selectClassName,
} from "@/modules/datasets/constants/dataset-ui";
import { formatDateTime, formatNumber } from "@/modules/datasets/lib/utils";
import type {
  HuggingFaceDatasetCatalogEntry,
  HuggingFaceImportConfig,
  HuggingFaceImportErrorType,
  HuggingFaceTokenStatus,
} from "@/modules/datasets/types";
import {
  ACCESS_LEVELS,
  DATASET_TYPES,
  HF_IMPORT_MODES,
} from "@/modules/datasets/types";
import { fieldClassName } from "@/modules/tasks/constants/task-ui";
import { cn } from "@/lib/utils";

const ERROR_MESSAGES: Record<
  HuggingFaceImportErrorType,
  { title: string; explanation: string; action: string }
> = {
  token_invalid: {
    title: "Hugging Face token invalid",
    explanation: "The access token could not be validated. Check your token and try again.",
    action: "Validate a valid token before importing gated or private datasets.",
  },
  access_not_granted: {
    title: "Access not granted",
    explanation: "You do not have access to this private dataset repository.",
    action: "Request access from the dataset owner or use a valid token.",
  },
  gated_access_required: {
    title: "Gated dataset access required",
    explanation: "This dataset requires gated access from Hugging Face.",
    action: "Accept the license on Hugging Face and validate your token.",
  },
  dataset_not_found: {
    title: "Dataset not found",
    explanation: "No dataset matched your search query on Hugging Face.",
    action: "Check the repo ID (path) and try again.",
  },
  config_not_found: {
    title: "Config not found",
    explanation: "The selected config name does not exist for this dataset.",
    action: "Choose a valid config from the available options.",
  },
  split_not_found: {
    title: "Split not found",
    explanation: "The selected split is not available for this config.",
    action: "Choose a valid split (e.g. train, validation, test).",
  },
  trust_remote_code_required: {
    title: "trust_remote_code required",
    explanation: "This dataset requires trust_remote_code=true when loading.",
    action: "Enable Trust Remote Code in import configuration.",
  },
};

type ImportHuggingFaceDatasetSheetProps = {
  open: boolean;
  onClose: () => void;
  importStep: number;
  setImportStep: (step: number) => void;
  hfToken: string;
  setHfToken: (token: string) => void;
  tokenStatus: HuggingFaceTokenStatus;
  validateToken: () => Promise<HuggingFaceTokenStatus>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchResults: HuggingFaceDatasetCatalogEntry[];
  searchHuggingFaceDatasets: (query: string) => HuggingFaceDatasetCatalogEntry[];
  selectedCatalogEntry: HuggingFaceDatasetCatalogEntry | null;
  setSelectedCatalogEntry: (entry: HuggingFaceDatasetCatalogEntry | null) => void;
  importConfig: HuggingFaceImportConfig;
  setImportConfig: React.Dispatch<React.SetStateAction<HuggingFaceImportConfig>>;
  importProgress: number;
  importCurrentStep: string;
  importError: HuggingFaceImportErrorType | null;
  isImporting: boolean;
  startImport: () => Promise<string | null>;
  resetImportFlow: () => void;
  onImportComplete: (datasetId: string) => void;
};

export function ImportHuggingFaceDatasetSheet(props: ImportHuggingFaceDatasetSheetProps) {
  const {
    open,
    onClose,
    importStep,
    setImportStep,
    hfToken,
    setHfToken,
    tokenStatus,
    validateToken,
    searchQuery,
    setSearchQuery,
    searchResults,
    searchHuggingFaceDatasets,
    selectedCatalogEntry,
    setSelectedCatalogEntry,
    importConfig,
    setImportConfig,
    importProgress,
    importCurrentStep,
    importError,
    isImporting,
    startImport,
    resetImportFlow,
    onImportComplete,
  } = props;

  useEffect(() => {
    if (!open) resetImportFlow();
  }, [open, resetImportFlow]);

  if (!open) return null;

  const handleClose = () => {
    if (isImporting) return;
    resetImportFlow();
    onClose();
  };

  const handleSearch = () => {
    searchHuggingFaceDatasets(searchQuery);
  };

  const handleSelectEntry = (entry: HuggingFaceDatasetCatalogEntry) => {
    const defaultConfig =
      entry.configs.find((c) => c.name === entry.defaultConfig) ?? entry.configs[0]!;
    const defaultSplit = defaultConfig.splits[0]!.name;
    setSelectedCatalogEntry(entry);
    setImportConfig((c) => ({
      ...c,
      config: defaultConfig.name,
      split: defaultSplit,
      name: entry.datasetName,
      description: entry.description,
      tags: entry.tags.slice(0, 5),
      trustRemoteCode: entry.requiresTrustRemoteCode,
      streaming: c.importMode === "Streaming",
    }));
    setImportStep(2);
  };

  const handleImport = async () => {
    const datasetId = await startImport();
    if (datasetId) {
      setTimeout(() => {
        onImportComplete(datasetId);
        handleClose();
      }, 1000);
    }
  };

  const activeConfig = selectedCatalogEntry?.configs.find((c) => c.name === importConfig.config);
  const availableSplits = activeConfig?.splits ?? [];

  const tokenStatusColor: Record<HuggingFaceTokenStatus, string> = {
    "Not Connected": "text-[#a1a1aa]",
    Valid: "text-[#15803d]",
    Invalid: "text-[#dc2626]",
    Expired: "text-[#b45309]",
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} aria-hidden />
      <aside className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2 className={cn("text-[#ff5001]", datasetUi.section)}>Import from Hugging Face</h2>
            <p className="text-[12px] text-[#5d5d5d]">
              Step {importStep + 1} of {HF_IMPORT_STEPS.length}: {HF_IMPORT_STEPS[importStep]}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isImporting}
            className="text-[#a1a1aa] hover:text-[#551d00] disabled:opacity-50"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="border-b border-border px-4 py-3">
          <div className="flex gap-1">
            {HF_IMPORT_STEPS.map((step, i) => (
              <div
                key={step}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors",
                  i <= importStep ? "bg-[#ff5001]" : "bg-[#e5e7eb]"
                )}
              />
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {importStep === 0 ? (
            <div className="space-y-4">
              <p className="text-[14px] text-[#5d5d5d]">
                Connect your Hugging Face account. Token is optional for public datasets. Required
                for private or gated datasets (maps to <code className="text-[12px]">token</code> in{" "}
                <code className="text-[12px]">load_dataset</code>).
              </p>
              <label className="block space-y-1.5">
                <span className={datasetUi.label}>Hugging Face Access Token</span>
                <Input
                  type="password"
                  value={hfToken}
                  onChange={(e) => setHfToken(e.target.value)}
                  placeholder="hf_..."
                  className={fieldClassName}
                />
              </label>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => validateToken()}
                  disabled={!hfToken.trim()}
                >
                  Validate Token
                </Button>
                <span className={cn("text-[13px] font-medium", tokenStatusColor[tokenStatus])}>
                  Token status: {tokenStatus}
                </span>
              </div>
            </div>
          ) : null}

          {importStep === 1 ? (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className={datasetUi.label}>
                  Search dataset by repo ID (path) or keyword
                </span>
                <div className="flex gap-2">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="databricks/databricks-dolly-15k"
                    className={fieldClassName}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  />
                  <Button type="button" onClick={handleSearch}>
                    <Search className="size-4" />
                    Search
                  </Button>
                </div>
              </label>

              {searchQuery.trim() && searchResults.length === 0 ? (
                <ErrorState
                  title="Dataset not found"
                  explanation="No dataset matched your search query on Hugging Face."
                  action="Check the repo ID (path) and try again."
                  onRetry={handleSearch}
                />
              ) : null}

              <div className="space-y-3">
                {searchResults.map((entry) => (
                  <div key={entry.repoId} className={cn(panelClassName, "p-4")}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-[#ff5001]">{entry.datasetName}</h3>
                        <p className="text-[12px] text-[#5d5d5d]">{entry.repoId}</p>
                        <div className="mt-2 flex flex-wrap gap-2 text-[12px] text-[#5d5d5d]">
                          <span>{entry.author}</span>
                          <span>·</span>
                          <span>{entry.taskCategories.join(", ")}</span>
                          <AccessBadge access={entry.accessType} />
                        </div>
                        <div className="mt-2 flex flex-wrap gap-3 text-[12px] text-[#5d5d5d]">
                          <span>License: {entry.license}</span>
                          <span>{formatNumber(entry.downloads)} downloads</span>
                          <span>{formatNumber(entry.likes)} likes</span>
                          <span>Size: {entry.sizeCategory}</span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-[12px] text-[#5d5d5d]">
                          {entry.description}
                        </p>
                      </div>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleSelectEntry(entry)}>
                        Preview
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {importStep === 2 && selectedCatalogEntry ? (
            <div className="space-y-4">
              <PreviewSection entry={selectedCatalogEntry} />
              {selectedCatalogEntry.gated ? (
                <WarningBanner
                  icon={ShieldAlert}
                  title="Gated access required"
                  message="This dataset requires gated access from Hugging Face."
                />
              ) : null}
              {selectedCatalogEntry.requiresTrustRemoteCode ? (
                <WarningBanner
                  icon={AlertTriangle}
                  title="trust_remote_code required"
                  message="Enable trust_remote_code when loading this dataset."
                />
              ) : null}
            </div>
          ) : null}

          {importStep === 3 && selectedCatalogEntry ? (
            <div className="space-y-4">
              <p className="text-[13px] text-[#5d5d5d]">
                Configure import parameters matching Hugging Face{" "}
                <code className="text-[12px]">datasets.load_dataset()</code>.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <ConfigField label="Dataset Name">
                  <Input
                    value={importConfig.name}
                    onChange={(e) => setImportConfig((c) => ({ ...c, name: e.target.value }))}
                    className={fieldClassName}
                  />
                </ConfigField>
                <ConfigField label="Dataset Type">
                  <select
                    value={importConfig.datasetType}
                    onChange={(e) =>
                      setImportConfig((c) => ({
                        ...c,
                        datasetType: e.target.value as HuggingFaceImportConfig["datasetType"],
                      }))
                    }
                    className={selectClassName}
                  >
                    {DATASET_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </ConfigField>
                <ConfigField label="path (repo_id)" hint="Repository ID on Hugging Face Hub">
                  <Input value={selectedCatalogEntry.repoId} readOnly className={fieldClassName} />
                </ConfigField>
                <ConfigField label="name (config)" hint="Config/subset name">
                  <select
                    value={importConfig.config}
                    onChange={(e) => {
                      const nextConfig = selectedCatalogEntry.configs.find(
                        (c) => c.name === e.target.value
                      );
                      setImportConfig((c) => ({
                        ...c,
                        config: e.target.value,
                        split: nextConfig?.splits[0]?.name ?? c.split,
                      }));
                    }}
                    className={selectClassName}
                  >
                    {selectedCatalogEntry.configs.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                        {c.default ? " (default)" : ""}
                      </option>
                    ))}
                  </select>
                </ConfigField>
                <ConfigField label="split" hint="Dataset split to load">
                  <select
                    value={importConfig.split}
                    onChange={(e) => setImportConfig((c) => ({ ...c, split: e.target.value }))}
                    className={selectClassName}
                  >
                    {availableSplits.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name} ({formatNumber(s.numRows)} rows)
                      </option>
                    ))}
                  </select>
                </ConfigField>
                <ConfigField label="revision" hint="Git revision (branch, tag, commit)">
                  <Input
                    value={importConfig.revision}
                    onChange={(e) => setImportConfig((c) => ({ ...c, revision: e.target.value }))}
                    placeholder="main"
                    className={fieldClassName}
                  />
                </ConfigField>
                <ConfigField label="Import Mode">
                  <select
                    value={importConfig.importMode}
                    onChange={(e) => {
                      const mode = e.target.value as HuggingFaceImportConfig["importMode"];
                      setImportConfig((c) => ({
                        ...c,
                        importMode: mode,
                        streaming: mode === "Streaming",
                      }));
                    }}
                    className={selectClassName}
                  >
                    {HF_IMPORT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </ConfigField>
                <ConfigField label="Access Level">
                  <select
                    value={importConfig.accessLevel}
                    onChange={(e) =>
                      setImportConfig((c) => ({
                        ...c,
                        accessLevel: e.target.value as HuggingFaceImportConfig["accessLevel"],
                      }))
                    }
                    className={selectClassName}
                  >
                    {ACCESS_LEVELS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </ConfigField>
                <ConfigField label="Owner">
                  <Input
                    value={importConfig.owner}
                    onChange={(e) => setImportConfig((c) => ({ ...c, owner: e.target.value }))}
                    className={fieldClassName}
                  />
                </ConfigField>
                <ConfigField label="Max Rows" hint="Optional row limit for import">
                  <Input
                    type="number"
                    min={1}
                    value={importConfig.maxRows ?? ""}
                    onChange={(e) =>
                      setImportConfig((c) => ({
                        ...c,
                        maxRows: e.target.value ? Number(e.target.value) : null,
                      }))
                    }
                    placeholder="All rows"
                    className={fieldClassName}
                  />
                </ConfigField>
              </div>

              <div className="flex flex-wrap gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-[#551d00]">
                  <input
                    type="checkbox"
                    checked={importConfig.streaming}
                    onChange={(e) =>
                      setImportConfig((c) => ({ ...c, streaming: e.target.checked }))
                    }
                    className="rounded border-input text-[#ff5001]"
                  />
                  streaming
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-[#551d00]">
                  <input
                    type="checkbox"
                    checked={importConfig.trustRemoteCode}
                    onChange={(e) =>
                      setImportConfig((c) => ({ ...c, trustRemoteCode: e.target.checked }))
                    }
                    className="rounded border-input text-[#ff5001]"
                  />
                  trust_remote_code
                </label>
              </div>

              <ConfigField label="Description">
                <textarea
                  value={importConfig.description}
                  onChange={(e) => setImportConfig((c) => ({ ...c, description: e.target.value }))}
                  rows={2}
                  className={cn(selectClassName, "min-h-[60px] resize-y py-2")}
                />
              </ConfigField>

              {activeConfig ? (
                <div className={cn(panelClassName, "p-4")}>
                  <h4 className="text-[13px] font-semibold text-[#551d00]">Schema features</h4>
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-left text-[12px]">
                      <thead>
                        <tr className="text-[#5d5d5d]">
                          <th className="py-1 pr-3">Column</th>
                          <th className="py-1 pr-3">dtype</th>
                          <th className="py-1">Example</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeConfig.features.map((f) => (
                          <tr key={f.name} className="border-t border-[#f0f0f0]">
                            <td className="py-1.5 pr-3 font-medium text-[#551d00]">{f.name}</td>
                            <td className="py-1.5 pr-3 text-[#5d5d5d]">{f.dtype}</td>
                            <td className="max-w-[200px] truncate py-1.5 text-[#5d5d5d]">
                              {f.example ?? "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              <div className={cn(panelClassName, "p-4")}>
                <h4 className="text-[13px] font-semibold text-[#551d00]">Pre-import validation</h4>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {HF_IMPORT_VALIDATION_CHECKS.map((check) => (
                    <li key={check} className="flex items-center gap-2 text-[13px] text-[#5d5d5d]">
                      <CheckCircle2 className="size-4 text-[#22c55e]" />
                      {check}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          {importStep === 4 ? (
            <div className="space-y-4">
              {importError ? (
                <ErrorState
                  title={ERROR_MESSAGES[importError].title}
                  explanation={ERROR_MESSAGES[importError].explanation}
                  action={ERROR_MESSAGES[importError].action}
                  onRetry={() => setImportStep(3)}
                />
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-[#551d00]">
                        {importCurrentStep || "Starting import..."}
                      </span>
                      <span className="tabular-nums text-[#5d5d5d]">{importProgress}%</span>
                    </div>
                    <Progress value={importProgress} />
                  </div>
                  {isImporting ? (
                    <div className="flex items-center gap-2 text-[13px] text-[#5d5d5d]">
                      <Loader2 className="size-4 animate-spin text-[#ff5001]" />
                      Import in progress...
                    </div>
                  ) : importProgress === 100 ? (
                    <div className="flex items-center gap-2 rounded-lg bg-[#ecfdf3] p-4 text-[13px] text-[#15803d]">
                      <CheckCircle2 className="size-5" />
                      Import completed successfully.
                    </div>
                  ) : null}
                </>
              )}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <Button
            type="button"
            variant="outline"
            disabled={importStep === 0 || isImporting}
            onClick={() => setImportStep(Math.max(0, importStep - 1))}
          >
            <ChevronLeft className="size-4" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isImporting}>
              Cancel
            </Button>
            {importStep < 3 ? (
              <Button
                type="button"
                disabled={importStep === 1 && !selectedCatalogEntry && searchResults.length === 0}
                onClick={() => {
                  if (importStep === 0) setImportStep(1);
                  else if (importStep === 1 && selectedCatalogEntry) setImportStep(2);
                  else if (importStep === 2) setImportStep(3);
                  else if (importStep === 1) handleSearch();
                }}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            ) : importStep === 3 ? (
              <Button type="button" onClick={handleImport} disabled={!selectedCatalogEntry}>
                <Download className="size-4" />
                Import Dataset
              </Button>
            ) : importError ? (
              <Button type="button" onClick={() => setImportStep(3)}>
                Retry
              </Button>
            ) : null}
          </div>
        </div>
      </aside>
    </div>
  );
}

function PreviewSection({ entry }: { entry: HuggingFaceDatasetCatalogEntry }) {
  const defaultConfig =
    entry.configs.find((c) => c.name === entry.defaultConfig) ?? entry.configs[0]!;

  return (
    <div className={cn(panelClassName, "space-y-3 p-4")}>
      <h3 className="font-semibold text-[#ff5001]">{entry.datasetName}</h3>
      <dl className="grid gap-2 text-[13px] sm:grid-cols-2">
        <Meta label="path (repo_id)" value={entry.repoId} />
        <Meta label="Author" value={entry.author} />
        <Meta label="Task Categories" value={entry.taskCategories.join(", ")} />
        <Meta label="License" value={entry.license} />
        <Meta label="Access Type" value={entry.accessType} />
        <Meta label="Size Category" value={entry.sizeCategory} />
        <Meta label="Default Config" value={entry.defaultConfig} />
        <Meta label="Downloads" value={formatNumber(entry.downloads)} />
      </dl>
      <div>
        <p className="text-[12px] font-medium text-[#5d5d5d]">Available configs & splits</p>
        <ul className="mt-1 space-y-1 text-[12px] text-[#5d5d5d]">
          {entry.configs.map((c) => (
            <li key={c.name}>
              <strong className="text-[#551d00]">{c.name}</strong>:{" "}
              {c.splits.map((s) => `${s.name} (${formatNumber(s.numRows)})`).join(", ")}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-[12px] font-medium text-[#5d5d5d]">Features ({defaultConfig.name})</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {defaultConfig.features.map((f) => (
            <span
              key={f.name}
              className="rounded-full bg-[#fff0e8] px-2 py-0.5 text-[10px] font-medium text-[#c2410c]"
            >
              {f.name}: {f.dtype}
            </span>
          ))}
        </div>
      </div>
      <a
        href={`https://huggingface.co/datasets/${entry.repoId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[13px] text-[#ff5001] hover:underline"
      >
        View on Hugging Face
        <ExternalLink className="size-3.5" />
      </a>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium text-[#a1a1aa] uppercase">{label}</dt>
      <dd className="text-[#551d00]">{value}</dd>
    </div>
  );
}

function ConfigField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className={datasetUi.label}>{label}</span>
      {hint ? <span className="block text-[11px] text-[#a1a1aa]">{hint}</span> : null}
      {children}
    </label>
  );
}

function AccessBadge({ access }: { access: string }) {
  const styles =
    access === "Gated"
      ? "bg-[#fef3c7] text-[#b45309]"
      : access === "Private"
        ? "bg-[#fef2f2] text-[#dc2626]"
        : "bg-[#ecfdf3] text-[#15803d]";
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", styles)}>{access}</span>
  );
}

function WarningBanner({
  icon: Icon,
  title,
  message,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  message: string;
}) {
  return (
    <div className="flex gap-3 rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3">
      <Icon className="size-5 shrink-0 text-[#b45309]" />
      <div>
        <p className="text-[13px] font-semibold text-[#b45309]">{title}</p>
        <p className="text-[12px] text-[#92400e]">{message}</p>
      </div>
    </div>
  );
}

function ErrorState({
  title,
  explanation,
  action,
  onRetry,
}: {
  title: string;
  explanation: string;
  action: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4">
      <div className="flex gap-3">
        <XCircle className="size-5 shrink-0 text-[#dc2626]" />
        <div className="space-y-2">
          <p className="text-[14px] font-semibold text-[#dc2626]">{title}</p>
          <p className="text-[13px] text-[#7f1d1d]">{explanation}</p>
          <p className="text-[12px] text-[#991b1b]">{action}</p>
          {onRetry ? (
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              Retry
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
