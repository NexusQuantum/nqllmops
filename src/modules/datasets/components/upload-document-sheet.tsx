"use client";

import { FileUp, X } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { selectClassName } from "@/modules/datasets/constants/dataset-ui";
import type { Dataset } from "@/modules/datasets/types";
import { cn } from "@/lib/utils";

type UploadDocumentSheetProps = {
  open: boolean;
  knowledgeBases: Dataset[];
  defaultKnowledgeBaseId?: string;
  onClose: () => void;
  onUpload: (knowledgeBaseId: string, files: File[], indexAfterUpload: boolean) => Promise<void>;
};

export function UploadDocumentSheet({
  open,
  knowledgeBases,
  defaultKnowledgeBaseId,
  onClose,
  onUpload,
}: UploadDocumentSheetProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [kbId, setKbId] = useState(defaultKnowledgeBaseId ?? knowledgeBases[0]?.id ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [indexAfterUpload, setIndexAfterUpload] = useState(true);
  const [uploading, setUploading] = useState(false);

  if (!open) return null;

  const handleFiles = (list: FileList | null) => {
    if (!list?.length) return;
    setFiles((prev) => [...prev, ...Array.from(list)]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!kbId || files.length === 0) return;
    setUploading(true);
    await onUpload(kbId, files, indexAfterUpload);
    setFiles([]);
    setUploading(false);
    onClose();
  };

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-40 bg-black/30"
        aria-label="Close upload panel"
        onClick={onClose}
      />
      <aside
        className="fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-white shadow-xl"
        role="dialog"
        aria-labelledby="upload-documents-title"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="upload-documents-title" className="text-lg font-semibold text-[#ff5001]">
              Upload documents
            </h2>
            <p className="mt-0.5 text-[13px] text-[#5d5d5d]">
              Add source files to a knowledge base for search and Q&amp;A.
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <label className="block space-y-1.5">
            <span className="text-[12px] font-medium text-[#5d5d5d]">Knowledge base</span>
            <select
              value={kbId}
              onChange={(e) => setKbId(e.target.value)}
              className={selectClassName}
              disabled={knowledgeBases.length === 0}
            >
              {knowledgeBases.length === 0 ? (
                <option value="">No knowledge bases yet</option>
              ) : (
                knowledgeBases.map((kb) => (
                  <option key={kb.id} value={kb.id}>
                    {kb.name}
                  </option>
                ))
              )}
            </select>
          </label>

          <div
            className={cn(
              "rounded-lg border-2 border-dashed border-[#e2e8f0] bg-[#fafafa] px-6 py-10 text-center",
              "hover:border-[#ff5001]/40"
            )}
          >
            <FileUp className="mx-auto size-8 text-[#ff5001]/70" />
            <p className="mt-3 text-[14px] font-medium text-[#551d00]">Drop files here</p>
            <p className="mt-1 text-[12px] text-[#5d5d5d]">PDF, Markdown, TXT, DOCX, HTML</p>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept=".pdf,.md,.markdown,.txt,.docx,.html,.htm"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => inputRef.current?.click()}
            >
              Browse files
            </Button>
          </div>

          {files.length > 0 ? (
            <ul className="space-y-2 rounded-lg border border-border p-3">
              {files.map((file) => (
                <li
                  key={`${file.name}-${file.size}`}
                  className="flex items-center justify-between gap-2 text-[13px]"
                >
                  <span className="truncate text-[#551d00]">{file.name}</span>
                  <button
                    type="button"
                    className="shrink-0 text-[12px] text-[#dc2626] hover:underline"
                    onClick={() =>
                      setFiles((prev) => prev.filter((f) => f !== file))
                    }
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <label className="flex items-center gap-2 text-[13px] text-[#551d00]">
            <input
              type="checkbox"
              checked={indexAfterUpload}
              onChange={(e) => setIndexAfterUpload(e.target.checked)}
              className="accent-[#ff5001]"
            />
            Index documents after upload
          </label>
        </div>

        <div className="flex gap-2 border-t border-border px-5 py-4">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={!kbId || files.length === 0 || uploading}
            onClick={() => void handleSubmit()}
          >
            {uploading ? "Uploading…" : `Upload ${files.length || ""} file${files.length === 1 ? "" : "s"}`}
          </Button>
        </div>
      </aside>
    </>
  );
}
