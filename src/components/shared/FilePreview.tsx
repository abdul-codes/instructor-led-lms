import { useCallback, useEffect, useState } from "react";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import prismJs from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import prismTs from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import prismPy from "react-syntax-highlighter/dist/esm/languages/prism/python";
import prismJava from "react-syntax-highlighter/dist/esm/languages/prism/java";
import prismC from "react-syntax-highlighter/dist/esm/languages/prism/c";
import prismCpp from "react-syntax-highlighter/dist/esm/languages/prism/cpp";
import prismCsharp from "react-syntax-highlighter/dist/esm/languages/prism/csharp";
import prismPhp from "react-syntax-highlighter/dist/esm/languages/prism/php";
import prismRuby from "react-syntax-highlighter/dist/esm/languages/prism/ruby";
import prismGo from "react-syntax-highlighter/dist/esm/languages/prism/go";
import prismRust from "react-syntax-highlighter/dist/esm/languages/prism/rust";
import prismSql from "react-syntax-highlighter/dist/esm/languages/prism/sql";
import prismBash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import prismJson from "react-syntax-highlighter/dist/esm/languages/prism/json";
import prismCss from "react-syntax-highlighter/dist/esm/languages/prism/css";
import prismMarkup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import prismYaml from "react-syntax-highlighter/dist/esm/languages/prism/yaml";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Download,
  ExternalLink,
  FileArchive,
  FileCode2,
  FileImage,
  FileText,
  Film,
  Link2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isSafeUrl } from "@/lib/url";

SyntaxHighlighter.registerLanguage("javascript", prismJs);
SyntaxHighlighter.registerLanguage("typescript", prismTs);
SyntaxHighlighter.registerLanguage("python", prismPy);
SyntaxHighlighter.registerLanguage("java", prismJava);
SyntaxHighlighter.registerLanguage("c", prismC);
SyntaxHighlighter.registerLanguage("cpp", prismCpp);
SyntaxHighlighter.registerLanguage("csharp", prismCsharp);
SyntaxHighlighter.registerLanguage("php", prismPhp);
SyntaxHighlighter.registerLanguage("ruby", prismRuby);
SyntaxHighlighter.registerLanguage("go", prismGo);
SyntaxHighlighter.registerLanguage("rust", prismRust);
SyntaxHighlighter.registerLanguage("sql", prismSql);
SyntaxHighlighter.registerLanguage("bash", prismBash);
SyntaxHighlighter.registerLanguage("json", prismJson);
SyntaxHighlighter.registerLanguage("css", prismCss);
SyntaxHighlighter.registerLanguage("markup", prismMarkup);
SyntaxHighlighter.registerLanguage("yaml", prismYaml);

const MAX_PREVIEW_CHARS = 100_000;

const CODE_LANGUAGE_BY_EXT: Record<string, string> = {
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  tsx: "typescript",
  mts: "typescript",
  cts: "typescript",
  py: "python",
  java: "java",
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  cxx: "cpp",
  hpp: "cpp",
  cs: "csharp",
  php: "php",
  rb: "ruby",
  go: "go",
  rs: "rust",
  sql: "sql",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  json: "json",
  css: "css",
  scss: "css",
  html: "markup",
  xml: "markup",
  yml: "yaml",
  yaml: "yaml",
};

const PLAIN_TEXT_EXTS = new Set(["txt", "md", "csv", "log"]);
const IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp"]);
const ARCHIVE_EXTS = new Set(["zip", "rar", "7z", "tar", "gz"]);

export type PreviewKind =
  | "text"
  | "video"
  | "pdf"
  | "image"
  | "code"
  | "plain"
  | "link"
  | "download"
  | "empty";

export function getFileName(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const segment = pathname.split("/").filter(Boolean).pop() ?? "";
    return decodeURIComponent(segment) || "file";
  } catch {
    const segment = url.split("?")[0].split("/").filter(Boolean).pop() ?? "";
    try {
      return decodeURIComponent(segment) || "file";
    } catch {
      return segment || "file";
    }
  }
}

export function getFileExtension(url: string): string {
  const name = getFileName(url);
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return "";
  return name.slice(dot + 1).toLowerCase();
}

export function getPreviewKind(
  contentType: string,
  url: string | null,
  hasBody: boolean,
): PreviewKind {
  if (contentType === "text") return hasBody ? "text" : "empty";
  if (contentType === "link") return url ? "link" : "empty";
  if (!url) return "empty";
  if (contentType === "video") return "video";
  const ext = getFileExtension(url);
  if (!ext) return "download";
  if (ext === "pdf") return "pdf";
  if (IMAGE_EXTS.has(ext)) return "image";
  if (CODE_LANGUAGE_BY_EXT[ext]) return "code";
  if (PLAIN_TEXT_EXTS.has(ext)) return "plain";
  return "download";
}

export function getPreviewLanguage(url: string): string | null {
  return CODE_LANGUAGE_BY_EXT[getFileExtension(url)] ?? null;
}

// --- Force-download helper (fetch -> blob -> save with real filename) ---

export async function downloadFile(url: string, fileName: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = fileName || "download";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}

export function useDownloadFile() {
  const [downloading, setDownloading] = useState(false);

  const download = useCallback(async (url: string, fileName: string) => {
    setDownloading(true);
    try {
      await downloadFile(url, fileName);
    } catch {
      // Fall back to opening in a new tab (browser downloads what it can't render)
      window.open(url, "_blank", "noopener");
    } finally {
      setDownloading(false);
    }
  }, []);

  return { downloading, download };
}

// --- Code / plain-text preview (fetched + highlighted) ---

function CodePreview({
  url,
  language,
  fileName,
}: {
  url: string;
  language: string | null;
  fileName: string;
}) {
  const [code, setCode] = useState<string | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Reset the preview while the new file loads.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCode(null);
    setError(false);
    setTruncated(false);
    fetch(url)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (cancelled) return;
        if (text.length > MAX_PREVIEW_CHARS) {
          setTruncated(true);
          setCode(text.slice(0, MAX_PREVIEW_CHARS));
        } else {
          setCode(text);
        }
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-8 text-center">
        <FileText className="size-8 text-destructive/60" />
        <p className="text-sm font-medium">Couldn&apos;t load a preview of this file.</p>
        <p className="text-xs text-muted-foreground">
          Download it below to view the contents.
        </p>
      </div>
    );
  }

  if (code === null) {
    return (
      <div className="space-y-2 rounded-lg border p-4">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="flex items-center gap-2 border-b bg-muted/50 px-3 py-2">
        <FileCode2 className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate font-mono text-xs">{fileName}</span>
        {language && (
          <Badge variant="outline" className="ml-auto shrink-0 text-[10px] lowercase">
            {language}
          </Badge>
        )}
      </div>
      <div className="max-h-[480px] overflow-auto bg-[#1e1e1e]">
        {language ? (
          <SyntaxHighlighter
            language={language}
            style={vscDarkPlus}
            customStyle={{ margin: 0, background: "transparent", fontSize: 12.5 }}
            showLineNumbers
          >
            {code}
          </SyntaxHighlighter>
        ) : (
          <pre className="p-4 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap break-words text-neutral-200">
            {code}
          </pre>
        )}
      </div>
      {truncated && (
        <p className="border-t bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          Preview truncated — download the file to see everything.
        </p>
      )}
    </div>
  );
}

// --- Download card for non-previewable files ---

function FileDownloadCard({
  url,
  fileName,
  ext,
}: {
  url: string;
  fileName: string;
  ext: string;
}) {
  const isArchive = ARCHIVE_EXTS.has(ext);
  const Icon = isArchive ? FileArchive : FileText;
  const { downloading, download } = useDownloadFile();
  const safe = isSafeUrl(url);

  function triggerDownload() {
    if (downloading || !safe) return;
    void download(url, fileName);
  }

  return (
    <div className="overflow-hidden rounded-lg border transition-colors hover:border-primary/40">
      <a
        href={safe ? url : undefined}
        target={safe ? "_blank" : undefined}
        rel="noopener noreferrer"
        title={safe ? `Open ${fileName} in a new tab` : "This file link is not valid"}
        aria-disabled={!safe}
        className="flex items-center gap-4 bg-muted/40 p-5"
      >
        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-sm font-medium">{fileName}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {ext && (
              <Badge variant="secondary" className="text-[11px] uppercase">
                {ext}
              </Badge>
            )}
            <span className="text-xs text-muted-foreground">
              {safe ? "Click to open in a new tab" : "Link unavailable"}
            </span>
          </div>
        </div>
        <span
          role="button"
          tabIndex={0}
          aria-label={`Download ${fileName}`}
          title="Download"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            triggerDownload();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              triggerDownload();
            }
          }}
          className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-background text-muted-foreground transition-colors hover:text-foreground"
        >
          {downloading ? <Spinner className="size-4" /> : <Download className="size-4" />}
        </span>
      </a>
    </div>
  );
}

// --- Quick download icon-button (safe to nest inside clickable rows) ---

export function QuickDownloadButton({
  url,
  fileName,
  className,
}: {
  url: string;
  fileName?: string;
  className?: string;
}) {
  const { downloading, download } = useDownloadFile();
  const name = fileName ?? getFileName(url);
  const safe = isSafeUrl(url);

  // Quick download is an icon button; hide it entirely for invalid links.
  if (!safe) return null;

  function trigger() {
    if (downloading) return;
    void download(url, name);
  }

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={`Download ${name}`}
      title={`Download ${name}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        trigger();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          trigger();
        }
      }}
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      {downloading ? <Spinner className="size-3.5" /> : <Download className="size-3.5" />}
    </span>
  );
}

// --- Shared footer actions ---

export function FileActions({
  url,
  fileName,
  primary = false,
}: {
  url: string;
  fileName: string;
  primary?: boolean;
}) {
  const { downloading, download } = useDownloadFile();
  const safe = isSafeUrl(url);

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button
        variant={primary ? "default" : "outline"}
        className="w-full flex-1"
        disabled={downloading || !safe}
        onClick={() => void download(url, fileName)}
      >
        {downloading ? <Spinner className="size-4" /> : <Download className="size-4" />}
        {downloading ? "Downloading..." : "Download"}
      </Button>
      {safe && (
        <a href={url} target="_blank" rel="noopener noreferrer" className="flex-1">
          <Button variant="outline" className="w-full">
            <ExternalLink className="size-4" />
            Open in new tab
          </Button>
        </a>
      )}
    </div>
  );
}

// --- Full lesson content renderer ---

export type LessonContent = {
  contentType: string;
  contentUrl: string | null;
  contentBody: string | null;
  title: string;
};

export function LessonContentViewer({ lesson }: { lesson: LessonContent }) {
  const kind = getPreviewKind(lesson.contentType, lesson.contentUrl, !!lesson.contentBody);
  const url = lesson.contentUrl ?? "";
  const fileName = url ? getFileName(url) : "";
  const ext = url ? getFileExtension(url) : "";

  // Never render a stored URL into an <a>, <iframe>, or media src unless it is
  // http(s). Plain text lessons have no URL and are always fine.
  if (kind !== "text" && !isSafeUrl(url)) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-center">
        <Link2 className="size-8 text-muted-foreground/40" />
        <p className="text-sm font-medium">Content unavailable</p>
        <p className="text-xs text-muted-foreground">
          This lesson's link is missing or not valid.
        </p>
      </div>
    );
  }

  switch (kind) {
    case "text":
      return (
        <div className="prose prose-sm max-w-none whitespace-pre-wrap">
          {lesson.contentBody}
        </div>
      );
    case "video":
      return (
        <div className="aspect-video overflow-hidden rounded-lg border bg-black">
          <video src={url} controls className="h-full w-full" />
        </div>
      );
    case "pdf":
      return (
        <div className="overflow-hidden rounded-lg border">
          <iframe src={url} className="h-[60vh] min-h-[320px] w-full" title={lesson.title} />
        </div>
      );
    case "image":
      return (
        <div className="overflow-hidden rounded-lg border bg-muted/30">
          <img src={url} alt={lesson.title} className="mx-auto max-h-[560px] w-auto" />
        </div>
      );
    case "code":
      return <CodePreview url={url} language={getPreviewLanguage(url)} fileName={fileName} />;
    case "plain":
      return <CodePreview url={url} language={null} fileName={fileName} />;
    case "link":
      return (
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-lg border p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Link2 className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">External Link</p>
              <p className="truncate text-xs text-muted-foreground">{url}</p>
            </div>
          </div>
          <a href={url} target="_blank" rel="noopener noreferrer" className="block">
            <Button variant="outline" className="w-full">
              <ExternalLink className="size-4" />
              Open Link
            </Button>
          </a>
        </div>
      );
    case "download":
      return <FileDownloadCard url={url} fileName={fileName} ext={ext} />;
    case "empty":
    default:
      return (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <Film className="size-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            No content available for this lesson yet.
          </p>
        </div>
      );
  }
}

export function LessonTypeIcon({ kind, className }: { kind: PreviewKind; className?: string }) {
  const cls = cn("size-4", className);
  switch (kind) {
    case "video":
      return <Film className={cls} />;
    case "image":
      return <FileImage className={cls} />;
    case "code":
    case "plain":
      return <FileCode2 className={cls} />;
    case "link":
      return <Link2 className={cls} />;
    case "pdf":
    case "download":
      return <FileText className={cls} />;
    default:
      return <FileText className={cls} />;
  }
}
