"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { UploadCloud, X, Loader2, ImagePlus } from "lucide-react";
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

export function PhotoUpload({ label, currentUrl, kind, multiple, onUploaded, onRemoved }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function uploadFile(file: File) {
    setError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Upload gagal. Coba lagi.");
        return;
      }
      onUploaded(body.url);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setUploading(false);
    }
  }

  async function removeCurrent() {
    if (!currentUrl) return;
    if (!window.confirm("Hapus foto ini?")) return;
    try {
      await fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: currentUrl }),
      });
    } catch {
      // best effort — still clear local state
    }
    onRemoved?.(currentUrl);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
    files.forEach(uploadFile);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-text-secondary">{label}</p>

      {currentUrl ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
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
            dragOver ? "border-matcha-sage bg-matcha-sage/10" : "border-border-medium hover:border-matcha-sage/60"
          )}
        >
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-matcha-sage" />
          ) : (
            <UploadCloud className="h-8 w-8 text-matcha-sage" />
          )}
          <p className="text-sm font-medium text-text-primary">
            {uploading ? "Mengunggah foto..." : "Seret & letakkan foto di sini"}
          </p>
          <p className="text-xs text-text-muted">atau klik untuk memilih dari perangkat (maks. 8 MB)</p>
        </div>
      )}

      {currentUrl && (
        <Button type="button" variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
          <ImagePlus className="h-4 w-4" /> Ganti Foto
        </Button>
      )}

      {error && <p className="text-sm text-error">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          files.forEach(uploadFile);
          e.target.value = "";
        }}
      />
    </div>
  );
}
