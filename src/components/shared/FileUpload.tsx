import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Upload, X, FileIcon } from "lucide-react";
import { uploadFile } from "@/api/course-materials";
import { cn } from "@/lib/utils";

const DEFAULT_MAX_SIZE_MB = 50;

function isTypeAllowed(file: File, accept?: string): boolean {
  if (!accept) return true;
  const acceptTypes = accept.split(",").map((t) => t.trim());
  for (const pattern of acceptTypes) {
    if (pattern.endsWith("/*")) {
      const category = pattern.split("/")[0];
      if (file.type.startsWith(category + "/")) return true;
    } else if (pattern.startsWith(".")) {
      const ext = pattern.toLowerCase();
      if (file.name.toLowerCase().endsWith(ext)) return true;
    } else {
      if (file.type === pattern) return true;
    }
  }
  return false;
}

type FileUploadProps = {
  bucket: string;
  folder: string;
  onUpload: (url: string) => void;
  accept?: string;
  maxSizeMB?: number;
};

export function FileUpload({ bucket, folder, onUpload, accept, maxSizeMB = DEFAULT_MAX_SIZE_MB }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);

    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File too large. Max size is ${maxSizeMB}MB.`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (!isTypeAllowed(file, accept)) {
      setError(`Invalid file type. Allowed: ${accept ?? "any"}`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);
    setFileName(file.name);

    try {
      const path = `${folder}/${Date.now()}_${file.name}`;
      const url = await uploadFile(bucket, path, file);
      onUpload(url);
    } catch (err) {
      setError("Upload failed. Please try again.");
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) await handleFile(file);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function handleRemove() {
    setFileName(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {fileName && !uploading ? (
        <div className="flex items-center gap-2 rounded-lg border p-3">
          <FileIcon className="size-4 text-muted-foreground shrink-0" />
          <span className="text-sm flex-1 truncate">{fileName}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleRemove}
          >
            <X className="size-3" />
          </Button>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 cursor-pointer transition-colors",
            isDragOver
              ? "border-primary bg-primary/5"
              : "border-border hover:border-muted-foreground/50 hover:bg-muted/50",
            uploading && "pointer-events-none opacity-50"
          )}
        >
          {uploading ? (
            <>
              <Spinner className="size-5" />
              <p className="text-sm text-muted-foreground">Uploading {fileName}...</p>
            </>
          ) : (
            <>
              <Upload className="size-5 text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm font-medium">Click to upload or drag and drop</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {accept ? `Allowed: ${accept}` : "Any file type"}
                  {` • Max ${maxSizeMB}MB`}
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
