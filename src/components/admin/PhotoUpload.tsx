"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { UploadCloud, X, Loader2, ImagePlus, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface PhotoUploadProps {
  label: string;
  currentUrl?: string;
  kind: "cover" | "bride" | "groom" | "gallery";
  multiple?: boolean;
  onUploaded: (url: string) => void;
  onRemoved?: (url: string) => void;
}

interface UploadStatus {
  id: string;
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
}

export function PhotoUpload({ label, currentUrl, kind, multiple, onUploaded, onRemoved }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploads, setUploads] = useState<UploadStatus[]>([]);

  const hasActiveUpload = uploads.some((u) => u.status === "uploading");
  const anyError = uploads.some((u) => u.status === "error");

  async function uploadFile(file: File) {
    if (hasActiveUpload) return;
    const uploadId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setUploads((prev) => [...prev, { id: uploadId, file, status: "uploading" }]);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        const message = body.error || "Upload gagal. Coba lagi.";
        setUploads((prev) => prev.map((u) => (u.id === uploadId ? { ...u, status: "error", error: message } : u)));
        throw new Error(message);
      }

      if (!body.url) {
        const message = "Respons server tidak lengkap.";
        setUploads((prev) => prev.map((u) => (u.id === uploadId ? { ...u, status: "error", error: message } : u)));
        throw new Error(message);
      }

      setUploads((prev) => prev.map((u) => (u.id === uploadId ? { ...u, status: "success" } : u)));
      onUploaded(body.url);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Tidak dapat terhubung ke server.";
      setUploads((prev) => prev.map((u) => (u.id === uploadId ? { ...u, status: "error", error: message } : u)));
    }
  }

  async function removeCurrent() {
    if (!currentUrl) return;
    if (!window.confirm("Hapus foto ini?")) return;
    try {
      const res = await fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: currentUrl }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error || "Gagal menghapus foto.");
        return;
      }
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
      return;
    }
    onRemoved?.(currentUrl);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
    files.forEach(uploadFile);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    files.forEach(uploadFile);
    e.target.value = "";
  }

  // Clean up finished uploads from the list after a moment
  const hasFinished = uploads.some((u) => u.status === "success" || u.status === "error");
  useEffect(() => {
    if (!hasFinished || hasActiveUpload) return;
    const t = setTimeout(() => {
      setUploads((prev) => prev.filter((u) => u.status === "uploading" || u.status === "pending"));
    }, 2500);
    return () => clearTimeout(t);
  }, [hasFinished, hasActiveUpload]);

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-text-secondary">{label}</p>

      {currentUrl ? (
        <motion.div
          key={currentUrl}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border-light bg-creamy-oat-dark"
        >
          <Image src={currentUrl} alt={label} fill className="object-cover" unoptimized />
          <button
            type="button"
            onClick={removeCurrent}
            aria-label={`Hapus ${label}`}
            className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-error text-white opacity-0 shadow-medium transition-opacity group-hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-creamy-oat px-4 text-center transition-colors",
            dragOver ? "border-matcha-sage bg-matcha-sage/10" : "border-border-medium hover:border-matcha-sage/60",
            hasActiveUpload && "opacity-50 pointer-events-none"
          )}
        >
          {hasActiveUpload ? (
            <Loader2 className="h-8 w-8 animate-spin text-matcha-sage" />
          ) : (
            <UploadCloud className="h-8 w-8 text-matcha-sage" />
          )}
          <p className="text-sm font-medium text-text-primary">
            {hasActiveUpload ? "Mengunggah foto..." : "Seret & letakkan foto di sini"}
          </p>
          <p className="text-xs text-text-muted">atau klik untuk memilih dari perangkat (maks. 8 MB)</p>
        </div>
      )}

      {currentUrl && (
        <Button type="button" variant="secondary" size="sm" onClick={() => inputRef.current?.click()} disabled={hasActiveUpload}>
          <ImagePlus className="h-4 w-4" /> Ganti Foto
        </Button>
      )}

      {/* Per-file upload status */}
      {uploads.length > 0 && (
        <div className="space-y-1.5" role="status" aria-live="polite">
          {uploads.map((u) => (
            <div key={u.id} className="flex items-center gap-2 text-xs">
              {u.status === "uploading" && <Loader2 className="h-3.5 w-3.5 animate-spin text-matcha-sage" />}
              {u.status === "success" && <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />}
              {u.status === "error" && <X className="h-3.5 w-3.5 text-error" />}
              <span className="truncate flex-1 text-text-secondary">{u.file.name}</span>
              {u.status === "error" && <span className="text-error">{u.error}</span>}
            </div>
          ))}
        </div>
      )}

      {anyError && !hasActiveUpload && (
        <p className="text-sm text-error">
          Beberapa file gagal diunggah. Coba unggah ulang file yang error.
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={handleFileSelect}
        disabled={hasActiveUpload}
      />
    </div>
  );
}