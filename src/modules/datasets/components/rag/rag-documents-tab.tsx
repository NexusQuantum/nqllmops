"use client";

import { FileUp, FolderOpen, Trash2 } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RAG_INDEX_STATUS_STYLES, panelClassName, tableWrapClassName } from "@/modules/datasets/constants/dataset-ui";
import { formatFileSize } from "@/modules/datasets/lib/rag-utils";
import { formatDateTime } from "@/modules/datasets/lib/utils";
import type { Dataset, RagDocument } from "@/modules/datasets/types";
import { cn } from "@/lib/utils";

type RagDocumentsTabProps = {
  dataset: Dataset;
  onUpload: (fileName: string, sizeBytes: number) => void;
  onRemove: (documentId: string) => void;
  onReindex: () => void;
  isIndexing?: boolean;
};

export function RagDocumentsTab({
  dataset,
  onUpload,
  onRemove,
  onReindex,
  isIndexing = false,
}: RagDocumentsTabProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const rag = dataset.rag;
  if (!rag) return null;

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;
    Array.from(files).forEach((file) => onUpload(file.name, file.size));
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-4">
      <div className={cn(panelClassName, "flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between")}>
        <div>
          <div className="flex items-center gap-2">
            <FolderOpen className="size-4 text-[#ff5001]" />
            <p className="text-[14px] font-semibold text-[#551d00]">
              Storage folder:{" "}
              <span className="font-normal text-[#5d5d5d]">/{rag.indexConfig.folder}</span>
            </p>
            <RagStatusBadge status={rag.indexStatus} />
          </div>
          <p className="mt-1 text-[13px] text-[#5d5d5d]">
            Add PDF, Markdown, TXT, DOCX, or HTML files. After upload, index them to make content
            searchable in Interact and Evals.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.md,.markdown,.txt,.docx,.html,.htm"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <Button type="button" size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
            <FileUp className="size-4" />
            Upload Documents
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={rag.documents.length === 0 || rag.indexStatus === "Indexing" || isIndexing}
            onClick={onReindex}
          >
            {rag.indexStatus === "Indexing" || isIndexing ? "Indexing…" : "Index all documents"}
          </Button>
        </div>
      </div>

      {(rag.indexStatus === "Indexing" || isIndexing) && (
        <div className={cn(panelClassName, "space-y-2 p-4")}>
          <p className="text-[13px] font-medium text-[#551d00]">Building search index…</p>
          <Progress value={66} className="h-2" />
          <p className="text-[12px] text-[#5d5d5d]">
            Reading documents, splitting into passages, and preparing them for search.
          </p>
        </div>
      )}

      <MetricRow
        items={[
          ["Documents", String(rag.documents.length)],
          ["Passages", String(rag.totalChunks)],
          ["QA Pairs", String(rag.qaPairCount)],
          ["Last Indexed", rag.lastIndexedAt ? formatDateTime(rag.lastIndexedAt) : "Never"],
        ]}
      />

      {rag.documents.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
          <FileUp className="mx-auto size-8 text-[#ff5001]/60" />
          <p className="mt-3 text-[14px] font-medium text-[#551d00]">No documents yet</p>
          <p className="mt-1 text-[13px] text-[#5d5d5d]">
            Upload your first file to start building this knowledge base.
          </p>
        </div>
      ) : (
        <DocumentsTable documents={rag.documents} onRemove={onRemove} />
      )}
    </div>
  );
}

function MetricRow({ items }: { items: [string, string][] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className={cn(panelClassName, "px-3 py-2.5")}>
          <p className="text-[10px] font-medium tracking-wide text-[#a1a1aa] uppercase">{label}</p>
          <p className="mt-0.5 text-[15px] font-semibold tabular-nums text-[#ff5001]">{value}</p>
        </div>
      ))}
    </div>
  );
}

function DocumentsTable({
  documents,
  onRemove,
}: {
  documents: RagDocument[];
  onRemove: (id: string) => void;
}) {
  return (
    <div className={tableWrapClassName}>
      <table className="w-full text-left text-[13px]">
        <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
          <tr>
            <th className="p-2">Name</th>
            <th className="p-2">Type</th>
            <th className="p-2">Size</th>
            <th className="p-2">Status</th>
            <th className="p-2">Chunks</th>
            <th className="p-2">Uploaded</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr key={doc.id} className="border-t border-border">
              <td className="p-2 font-medium text-[#551d00]">{doc.name}</td>
              <td className="p-2">{doc.type}</td>
              <td className="p-2 tabular-nums">{formatFileSize(doc.sizeBytes)}</td>
              <td className="p-2">
                <DocStatusBadge status={doc.status} />
              </td>
              <td className="p-2 tabular-nums">{doc.chunkCount || "—"}</td>
              <td className="p-2">{formatDateTime(doc.uploadedAt)}</td>
              <td className="p-2">
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  className="text-[#dc2626]"
                  onClick={() => onRemove(doc.id)}
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RagStatusBadge({ status }: { status: string }) {
  const style = RAG_INDEX_STATUS_STYLES[status] ?? RAG_INDEX_STATUS_STYLES["Not Indexed"]!;
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", style.bg, style.text)}>
      {status}
    </span>
  );
}

function DocStatusBadge({ status }: { status: RagDocument["status"] }) {
  const styles: Record<RagDocument["status"], string> = {
    Pending: "bg-[#f4f4f5] text-[#71717a]",
    Processing: "bg-[#fff7ed] text-[#c2410c]",
    Indexed: "bg-[#ecfdf3] text-[#15803d]",
    Failed: "bg-[#fef2f2] text-[#dc2626]",
  };
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", styles[status])}>
      {status}
    </span>
  );
}
