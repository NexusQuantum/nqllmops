"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Cloud,
  Database,
  Download,
  FileUp,
  Globe,
  PenLine,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DatasetFormField } from "@/modules/datasets/components/dataset-form-field";
import { DatasetWizardStepper } from "@/modules/datasets/components/dataset-wizard-stepper";
import {
  WIZARD_STEPS,
  datasetUi,
  panelClassName,
  searchFieldClassName,
  selectClassName,
  tableWrapClassName,
} from "@/modules/datasets/constants/dataset-ui";
import { getDefaultWizardValidation } from "@/modules/datasets/context/datasets-provider";
import {
  DEFAULT_SCHEMA_MAPPING,
  DEFAULT_VALIDATION_ISSUES,
  INVOICE_PREVIEW_ROWS,
} from "@/modules/datasets/data/preview-rows";
import { formatNumber, sourceLabel } from "@/modules/datasets/lib/utils";
import type {
  AccessLevel,
  CreateDatasetInput,
  DatasetSource,
  DatasetType,
  SchemaMappingRow,
  StandardField,
} from "@/modules/datasets/types";
import {
  ACCESS_LEVELS,
  DATASET_TYPES,
  STANDARD_FIELDS,
} from "@/modules/datasets/types";
import { cn } from "@/lib/utils";

type CreateDatasetWizardProps = {
  open: boolean;
  onClose: () => void;
  onSave: (input: CreateDatasetInput) => string;
  onSaveAndUseExperiment?: (datasetId: string) => void;
  onOpenHuggingFaceImport?: () => void;
  preset?: {
    datasetType?: DatasetType;
    source?: DatasetSource;
    name?: string;
    description?: string;
  };
};

const SOURCE_OPTIONS: {
  source: DatasetSource;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
}[] = [
  {
    source: "File Upload",
    title: "Upload File",
    description: "CSV, JSONL, Excel, TXT, PDF",
    icon: FileUp,
  },
  {
    source: "Hugging Face",
    title: "Hugging Face",
    description: "Import from Hugging Face Hub (load_dataset)",
    icon: Download,
  },
  {
    source: "Database",
    title: "Connect Database",
    description: "PostgreSQL, MySQL, MongoDB",
    icon: Database,
    disabled: true,
  },
  {
    source: "Cloud Storage",
    title: "Connect Storage",
    description: "S3, GCS, Azure Blob",
    icon: Cloud,
  },
  {
    source: "API",
    title: "API",
    description: "Import from internal or external API",
    icon: Globe,
  },
  {
    source: "Manual Input",
    title: "Manual Input",
    description: "Create sample Q&A manually",
    icon: PenLine,
  },
];

export function CreateDatasetWizard({
  open,
  onClose,
  onSave,
  onSaveAndUseExperiment,
  onOpenHuggingFaceImport,
  preset,
}: CreateDatasetWizardProps) {
  const defaults = getDefaultWizardValidation();
  const [step, setStep] = useState(0);
  const [source, setSource] = useState<DatasetSource | null>("File Upload");
  const [name, setName] = useState("Invoice Validation Dataset");
  const [description, setDescription] = useState(
    "Fine-tuning examples for warehouse invoice validation."
  );
  const [datasetType, setDatasetType] = useState<DatasetType>("Training Dataset");
  const [owner, setOwner] = useState("Erif");
  const [tags, setTags] = useState("invoice, validation, wms");
  const [accessLevel, setAccessLevel] = useState<AccessLevel>("Team");
  const [notes, setNotes] = useState("");
  const [mapping, setMapping] = useState<SchemaMappingRow[]>(defaults.mapping);
  const [previewSearch, setPreviewSearch] = useState("");
  const [previewPage, setPreviewPage] = useState(0);
  const [visibleCols, setVisibleCols] = useState<Record<string, boolean>>({
    instruction: true,
    input: true,
    expected_output: true,
    category: true,
    source: true,
    created_at: true,
  });

  const validation = useMemo(
    () => ({
      summary: defaults.summary,
      issues: defaults.issues,
    }),
    [defaults]
  );

  const missingRequired =
    !mapping.some((m) => m.standardField === "instruction") ||
    !mapping.some((m) => m.standardField === "expected_output");

  const filteredPreview = useMemo(() => {
    const q = previewSearch.trim().toLowerCase();
    if (!q) return INVOICE_PREVIEW_ROWS;
    return INVOICE_PREVIEW_ROWS.filter((r) =>
      Object.values(r).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [previewSearch]);

  const pageSize = 5;

  useEffect(() => {
    if (!open) return;
    setStep(0);
    if (preset) {
      if (preset.source) setSource(preset.source);
      if (preset.datasetType) setDatasetType(preset.datasetType);
      if (preset.name) setName(preset.name);
      if (preset.description) setDescription(preset.description);
    }
  }, [open, preset]);
  const previewSlice = filteredPreview.slice(
    previewPage * pageSize,
    previewPage * pageSize + pageSize
  );
  const previewPages = Math.max(1, Math.ceil(filteredPreview.length / pageSize));

  if (!open) return null;

  function handleAutoMap() {
    setMapping(DEFAULT_SCHEMA_MAPPING.map((m) => ({ ...m })));
  }

  function handleResetMapping() {
    setMapping(
      DEFAULT_SCHEMA_MAPPING.map((m) => ({
        ...m,
        standardField: "" as StandardField | "",
        mappingStatus: "Missing" as const,
      }))
    );
  }

  function buildInput(saveAsDraft?: boolean): CreateDatasetInput {
    return {
      name: name.trim() || "Untitled Dataset",
      description,
      datasetType,
      source: source ?? "File Upload",
      owner,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      accessLevel,
      notes,
      schemaMapping: mapping,
      validationSummary: validation.summary,
      issues: validation.issues,
      saveAsDraft,
    };
  }

  function resetAndClose() {
    setStep(0);
    onClose();
  }

  function handleSaveDraft() {
    onSave({ ...buildInput(true) });
    resetAndClose();
  }

  function handleSave() {
    onSave(buildInput(false));
    resetAndClose();
  }

  function handleSaveAndUse() {
    const id = onSave(buildInput(false));
    onSaveAndUseExperiment?.(id);
    resetAndClose();
  }

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-50 bg-black/40"
        aria-label="Close create dataset"
        onClick={resetAndClose}
      />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-labelledby="create-dataset-title"
        aria-modal="true"
      >
        <div className="flex h-[min(92vh,880px)] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-xl">
          <header className="flex items-start justify-between gap-3 border-b border-[#e2e8f0] px-5 py-4">
            <div className="min-w-0">
              <h2 id="create-dataset-title" className={cn("text-[#ff5001]", datasetUi.section)}>
                Create Dataset
              </h2>
              <p className={cn("mt-0.5", datasetUi.subheading)}>
                Upload, connect, and validate a dataset for your LLM workflows.
              </p>
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={resetAndClose} aria-label="Close">
              <X className="size-4" />
            </Button>
          </header>

          <DatasetWizardStepper steps={WIZARD_STEPS} currentStep={step} />

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {step === 0 ? (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {SOURCE_OPTIONS.map((opt) => (
                    <button
                      key={opt.source}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => !opt.disabled && setSource(opt.source)}
                      className={cn(
                        "rounded-lg border p-4 text-left transition-colors",
                        opt.disabled && "cursor-not-allowed opacity-50",
                        source === opt.source
                          ? "border-[#ff5001] bg-[#fff0e8]/40 shadow-[0_0_0_1px_rgba(255,80,1,0.2)]"
                          : "border-[#e2e8f0] bg-white hover:border-[#ff5001]/25 hover:bg-[#fffaf7]"
                      )}
                    >
                      <opt.icon className="mb-2 size-5 text-[#ff5001]" />
                      <p className="text-[14px] font-semibold text-[#551d00]">{opt.title}</p>
                      <p className="mt-1 text-[12px] leading-4 text-[#5d5d5d]">{opt.description}</p>
                      {opt.disabled ? (
                        <span className="mt-2 inline-block rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[10px] font-medium text-[#71717a]">
                          Coming soon
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
                {source === "Hugging Face" ? (
                  <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-[13px] text-[#92400e]">
                    Hugging Face import uses dedicated flow with{" "}
                    <code className="text-[12px]">path</code>, <code className="text-[12px]">name</code>
                    , <code className="text-[12px]">split</code>, and{" "}
                    <code className="text-[12px]">revision</code> parameters. Click Next to open
                    the import wizard.
                  </div>
                ) : null}
              </div>
            ) : null}

            {step === 1 ? (
              <div className="mx-auto max-w-xl space-y-4">
                <DatasetFormField label="Dataset Name" required helper="Unique name for this AI asset.">
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Invoice Validation Dataset"
                  />
                </DatasetFormField>
                <DatasetFormField label="Description" helper="What this dataset contains and how it will be used.">
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className={cn(selectClassName, "min-h-[72px] resize-y py-2")}
                    placeholder="Brief description..."
                  />
                </DatasetFormField>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DatasetFormField label="Dataset Type" helper="Recommended workflows depend on type.">
                    <select
                      value={datasetType}
                      onChange={(e) => setDatasetType(e.target.value as DatasetType)}
                      className={selectClassName}
                    >
                      {DATASET_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </DatasetFormField>
                  <DatasetFormField label="Access Level" helper="Who can view and use this dataset.">
                    <select
                      value={accessLevel}
                      onChange={(e) => setAccessLevel(e.target.value as AccessLevel)}
                      className={selectClassName}
                    >
                      {ACCESS_LEVELS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </DatasetFormField>
                </div>
                <DatasetFormField label="Owner" helper="Accountable for quality and access.">
                  <Input value={owner} onChange={(e) => setOwner(e.target.value)} />
                </DatasetFormField>
                <DatasetFormField label="Tags" helper="Comma-separated for search and organization.">
                  <Input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="invoice, wms"
                  />
                </DatasetFormField>
                <DatasetFormField label="Notes" helper="Optional internal notes.">
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className={cn(selectClassName, "resize-y py-2")}
                  />
                </DatasetFormField>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-4">
                <div className={cn(panelClassName, "grid grid-cols-2 gap-3 p-3 sm:grid-cols-5")}>
                  <SummaryPill label="Total rows" value={formatNumber(12000)} />
                  <SummaryPill label="Columns" value="6" />
                  <SummaryPill label="Format" value="JSONL" />
                  <SummaryPill label="Preview" value="Sample" />
                  <SummaryPill label="Warnings" value="4 empty cells" warn />
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative w-full max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#ff5001]/70" />
                    <Input
                      value={previewSearch}
                      onChange={(e) => {
                        setPreviewSearch(e.target.value);
                        setPreviewPage(0);
                      }}
                      placeholder="Search rows..."
                      className={searchFieldClassName}
                    />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {Object.keys(visibleCols).map((col) => (
                      <label
                        key={col}
                        className="flex cursor-pointer items-center gap-1.5 text-[12px] text-[#551d00]"
                      >
                        <input
                          type="checkbox"
                          checked={visibleCols[col]}
                          onChange={() => setVisibleCols((v) => ({ ...v, [col]: !v[col] }))}
                          className="rounded border-input text-[#ff5001]"
                        />
                        {col}
                      </label>
                    ))}
                  </div>
                </div>
                <div className={tableWrapClassName}>
                  <table className="w-full min-w-[640px] text-left text-[13px]">
                    <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
                      <tr>
                        {visibleCols.instruction ? <th className="px-3 py-2">instruction</th> : null}
                        {visibleCols.input ? <th className="px-3 py-2">input</th> : null}
                        {visibleCols.expected_output ? (
                          <th className="px-3 py-2">expected_output</th>
                        ) : null}
                        {visibleCols.category ? <th className="px-3 py-2">category</th> : null}
                        {visibleCols.source ? <th className="px-3 py-2">source</th> : null}
                        {visibleCols.created_at ? <th className="px-3 py-2">created_at</th> : null}
                      </tr>
                    </thead>
                    <tbody>
                      {previewSlice.map((row) => (
                        <tr
                          key={row.id}
                          className={cn(
                            "border-t border-[#f0f0f0]",
                            row.hasIssue && "bg-[#fef2f2]/40"
                          )}
                        >
                          {visibleCols.instruction ? (
                            <td className="max-w-[200px] truncate px-3 py-2">
                              {row.instruction || "—"}
                            </td>
                          ) : null}
                          {visibleCols.input ? (
                            <td className="max-w-[200px] truncate px-3 py-2">{row.input}</td>
                          ) : null}
                          {visibleCols.expected_output ? (
                            <td className="max-w-[160px] truncate px-3 py-2">
                              {row.expected_output}
                            </td>
                          ) : null}
                          {visibleCols.category ? (
                            <td className="px-3 py-2">{row.category}</td>
                          ) : null}
                          {visibleCols.source ? <td className="px-3 py-2">{row.source}</td> : null}
                          {visibleCols.created_at ? (
                            <td className="px-3 py-2 text-[#5d5d5d]">
                              {row.created_at.slice(0, 10)}
                            </td>
                          ) : null}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8"
                    disabled={previewPage === 0}
                    onClick={() => setPreviewPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-[#5d5d5d]">
                    Page {previewPage + 1} of {previewPages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8"
                    disabled={previewPage >= previewPages - 1}
                    onClick={() => setPreviewPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-4">
                {missingRequired ? (
                  <div className="flex items-center gap-2 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2.5 text-[13px] text-[#b45309]">
                    <AlertTriangle className="size-4 shrink-0" />
                    Map required fields: instruction and expected_output.
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Button type="button" size="sm" className="h-8" onClick={handleAutoMap}>
                    Auto Map Schema
                  </Button>
                  <Button type="button" size="sm" variant="outline" className="h-8" onClick={handleResetMapping}>
                    Reset Mapping
                  </Button>
                </div>
                <div className={tableWrapClassName}>
                  <table className="w-full text-left text-[13px]">
                    <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
                      <tr>
                        <th className="px-3 py-2">Dataset Column</th>
                        <th className="px-3 py-2">Standard Field</th>
                        <th className="px-3 py-2">Required</th>
                        <th className="px-3 py-2">Type</th>
                        <th className="px-3 py-2">Example</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mapping.map((row, idx) => (
                        <tr key={row.id} className="border-t border-[#f0f0f0]">
                          <td className="px-3 py-2 font-medium text-[#551d00]">{row.datasetColumn}</td>
                          <td className="px-3 py-2">
                            <select
                              value={row.standardField}
                              onChange={(e) => {
                                const next = [...mapping];
                                next[idx] = {
                                  ...row,
                                  standardField: e.target.value as StandardField | "",
                                  mappingStatus: e.target.value ? "Mapped" : "Missing",
                                };
                                setMapping(next);
                              }}
                              className={cn(selectClassName, "min-w-[160px]")}
                            >
                              <option value="">— Unmapped —</option>
                              {STANDARD_FIELDS.map((f) => (
                                <option key={f} value={f}>
                                  {f}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2 text-[#5d5d5d]">
                            {row.required ? "Required" : "Optional"}
                          </td>
                          <td className="px-3 py-2 text-[#5d5d5d]">{row.dataType}</td>
                          <td className="max-w-[180px] truncate px-3 py-2 text-[#5d5d5d]">
                            {row.exampleValue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                  {[
                    ["Total Rows", validation.summary.totalRows],
                    ["Valid Rows", validation.summary.validRows],
                    ["Invalid Rows", validation.summary.invalidRows],
                    ["Duplicates", validation.summary.duplicateRows],
                    ["Missing", validation.summary.missingValues],
                    ["PII", validation.summary.piiDetected],
                    ["Toxic", validation.summary.toxicContent],
                    ["Quality", `${validation.summary.dataQualityScore}%`],
                  ].map(([label, val]) => (
                    <div key={String(label)} className={cn(panelClassName, "px-3 py-2.5")}>
                      <p className="text-[10px] font-medium tracking-wide text-[#a1a1aa] uppercase">
                        {label}
                      </p>
                      <p className="mt-0.5 text-base font-semibold tabular-nums text-[#ff5001]">
                        {typeof val === "number" ? formatNumber(val) : val}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {["Download Issue Report", "Remove Invalid Rows", "Mask PII", "Create Cleaned Version"].map(
                    (label) => (
                      <Button key={label} type="button" size="sm" variant="outline" className="h-8">
                        {label}
                      </Button>
                    )
                  )}
                </div>
                <div className={tableWrapClassName}>
                  <table className="w-full text-left text-[13px]">
                    <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
                      <tr>
                        <th className="px-3 py-2">Row</th>
                        <th className="px-3 py-2">Issue Type</th>
                        <th className="px-3 py-2">Column</th>
                        <th className="px-3 py-2">Description</th>
                        <th className="px-3 py-2">Severity</th>
                        <th className="px-3 py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {validation.issues.map((issue) => (
                        <tr key={issue.id} className="border-t border-[#f0f0f0]">
                          <td className="px-3 py-2">{issue.rowNumber}</td>
                          <td className="px-3 py-2">{issue.issueType}</td>
                          <td className="px-3 py-2">{issue.column}</td>
                          <td className="px-3 py-2">{issue.description}</td>
                          <td className="px-3 py-2">{issue.severity}</td>
                          <td className="px-3 py-2">{issue.action}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-[13px] text-[#5d5d5d]">
                  Status after validation:{" "}
                  <strong className={validation.summary.invalidRows > 0 ? "text-[#b45309]" : "text-[#15803d]"}>
                    {validation.summary.invalidRows > 0 ? "Needs Review" : "Ready"}
                  </strong>
                </p>
              </div>
            ) : null}

            {step === 5 ? (
              <div className="mx-auto max-w-lg space-y-4">
                <Card className="border-[#e2e8f0] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-semibold text-[#ff5001]">
                      Review before save
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <dl className="space-y-0 text-[13px]">
                      <ReviewRow label="Dataset name" value={name} />
                      <ReviewRow label="Dataset type" value={datasetType} />
                      <ReviewRow label="Source" value={source ? sourceLabel(source) : "—"} />
                      <ReviewRow label="Total rows" value={formatNumber(validation.summary.totalRows)} />
                      <ReviewRow label="Valid rows" value={formatNumber(validation.summary.validRows)} />
                      <ReviewRow label="Invalid rows" value={formatNumber(validation.summary.invalidRows)} />
                      <ReviewRow
                        label="Validation status"
                        value={validation.summary.invalidRows > 0 ? "Needs Review" : "Ready"}
                      />
                      <ReviewRow
                        label="Schema mapping"
                        value={`${mapping.filter((m) => m.standardField).length} columns mapped`}
                      />
                      <ReviewRow label="Version" value="v1" />
                    </dl>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </div>

          <footer className="flex flex-col gap-2 border-t border-[#e2e8f0] bg-[#fafafa] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 gap-1.5"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
            >
              <ArrowLeft className="size-3.5" />
              Back
            </Button>

            {step === WIZARD_STEPS.length - 1 ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button type="button" variant="outline" size="sm" className="h-8" onClick={handleSaveDraft}>
                  Save as Draft
                </Button>
                <Button type="button" size="sm" className="h-8" onClick={handleSave}>
                  Save Dataset
                </Button>
                <Button type="button" variant="secondary" size="sm" className="h-8" onClick={handleSaveAndUse}>
                  Save &amp; Use in Experiment
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                className="h-8 gap-1.5"
                disabled={(step === 0 && !source) || (step === 3 && missingRequired)}
                onClick={() => {
                  if (step === 0 && source === "Hugging Face") {
                    resetAndClose();
                    onOpenHuggingFaceImport?.();
                    return;
                  }
                  setStep((s) => s + 1);
                }}
              >
                Next
                <ArrowRight className="size-3.5" />
              </Button>
            )}
          </footer>
        </div>
      </div>
    </>
  );
}

function SummaryPill({
  label,
  value,
  warn,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <div>
      <p className="text-[10px] font-medium tracking-wide text-[#a1a1aa] uppercase">{label}</p>
      <p className={cn("mt-0.5 text-sm font-semibold tabular-nums", warn ? "text-[#b45309]" : "text-[#ff5001]")}>
        {value}
      </p>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-[#f0f0f0] py-2.5 last:border-0">
      <dt className="text-[#5d5d5d]">{label}</dt>
      <dd className="text-right font-medium text-[#551d00]">{value}</dd>
    </div>
  );
}
