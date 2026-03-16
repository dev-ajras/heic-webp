"use client";

import { useCallback, useRef, useState } from "react";

interface DropZoneProps {
  onFilesAdded: (files: File[]) => void;
}

export default function DropZone({ onFilesAdded }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const heicFiles = Array.from(fileList).filter((f) =>
        f.name.toLowerCase().endsWith(".heic")
      );
      if (heicFiles.length > 0) {
        onFilesAdded(heicFiles);
      }
    },
    [onFilesAdded]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragActive(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter.current = 0;
      setIsDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        relative cursor-pointer rounded-2xl border-2 border-dashed
        transition-all duration-300 ease-out
        px-8 py-16 text-center
        ${
          isDragActive
            ? "animate-pulse-glow border-[var(--amber)] bg-[var(--amber-dim)]"
            : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-card)]"
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".heic,.HEIC"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Icon */}
      <div className="mb-6 flex justify-center">
        <div
          className={`
            rounded-xl p-4 transition-colors duration-300
            ${isDragActive ? "bg-[var(--amber)]" : "bg-[var(--bg-card)]"}
          `}
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isDragActive ? "#0a0a0a" : "#888888"}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-colors duration-300"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>
      </div>

      {/* Text */}
      <p
        className="font-[family-name:var(--font-jetbrains)] text-lg font-medium tracking-tight"
        style={{ color: isDragActive ? "var(--amber)" : "var(--text-primary)" }}
      >
        {isDragActive ? "Suelta los archivos aquí" : "Arrastra archivos HEIC aquí"}
      </p>
      <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
        o haz clic para seleccionar archivos
      </p>
      <p
        className="mt-4 font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-widest"
        style={{ color: "var(--text-muted)" }}
      >
        .heic → .webp
      </p>
    </div>
  );
}
