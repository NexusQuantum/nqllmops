"use client";

import { ExternalLink, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { RAG_INDEX_STATUS_STYLES, tableWrapClassName } from "@/modules/datasets/constants/dataset-ui";
import type { DocumentListItem } from "@/modules/datasets/lib/documents-utils";
import { formatFileSize } from "@/modules/datasets/lib/rag-utils";
import { formatDateTime } from "@/modules/datasets/lib/utils";
import type { RagDocument } from "@/modules/datasets/types";
import { cn } from "@/lib/utils";

type DocumentsTableProps = {
  items: DocumentListItem[];
  onOpenKnowledgeBase: (knowledgeBaseId: string) => void;
  onRemove: (knowledgeBaseId: string, documentId: string) => void;
};

export function DocumentsTable({ items, onOpenKnowledgeBase, onRemove }: DocumentsTableProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
        <p className="text-[14px] text-[#5d5d5d]">No documents match your filters.</p>
      </div>
    );
  }

  return (
    <div className={tableWrapClassName}>
      <table className="w-full text-left text-[13px]">
        <thead className="border-b border-[#e2e8f0] bg-[#fafafa] text-[12px] font-medium text-[#5d5d5d]">
          <tr>
            <th className="p-2">File name</th>
            <th className="p-2">Knowledge base</th>
            <th className="p-2">Type</th>
            <th className="p-2">Size</th>
            <th className="p-2">Status</th>
            <th className="p-2">Index</th>
            <th className="p-2">Uploaded</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-t border-border">
              <td className="p-2 font-medium text-[#551d00]">{item.document.name}</td>
              <td className="p-2">
                <button
                  type="button"
                  onClick={() => onOpenKnowledgeBase(item.knowledgeBaseId)}
                  className="inline-flex items-center gap-1 text-[#ff5001] hover:underline"
                >
                  {item.knowledgeBaseName}
                  <ExternalLink className="size-3 opacity-60" />
                </button>
              </td>
              <td className="p-2">{item.document.type}</td>
              <td className="p-2 tabular-nums">{formatFileSize(item.document.sizeBytes)}</td>
              <td className="p-2">
                <DocStatusBadge status={item.document.status} />
              </td>
              <td className="p-2">
                <IndexStatusBadge status={item.indexStatus} />
              </td>
              <td className="p-2">{formatDateTime(item.document.uploadedAt)}</td>
              <td className="p-2">
                <div className="flex flex-wrap gap-1">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => onOpenKnowledgeBase(item.knowledgeBaseId)}
                  >
                    Open
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    className="text-[#dc2626]"
                    onClick={() => onRemove(item.knowledgeBaseId, item.document.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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

function IndexStatusBadge({ status }: { status: string }) {
  const style = RAG_INDEX_STATUS_STYLES[status] ?? RAG_INDEX_STATUS_STYLES["Not Indexed"]!;
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", style.bg, style.text)}>
      {status}
    </span>
  );
}
