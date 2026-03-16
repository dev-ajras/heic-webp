"use client";

import { useState, useCallback } from "react";
import DropZone from "@/components/DropZone";
import Gallery from "@/components/Gallery";

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(0.5);

  const handleFilesAdded = useCallback((newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const handleClear = useCallback(() => {
    setFiles([]);
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Subtle radial gradient background */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(232,168,73,0.06) 0%, transparent 60%)",
        }}
      />

      <main className="relative z-10 mx-auto max-w-5xl px-6 py-16 sm:px-8 sm:py-24">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <div
              className="h-px flex-1 max-w-16"
              style={{ backgroundColor: "var(--border-subtle)" }}
            />
            <span
              className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-[0.3em]"
              style={{ color: "var(--text-muted)" }}
            >
              Conversor de imágenes
            </span>
            <div
              className="h-px flex-1 max-w-16"
              style={{ backgroundColor: "var(--border-subtle)" }}
            />
          </div>

          <h1
            className="font-[family-name:var(--font-jetbrains)] text-4xl font-bold tracking-tight sm:text-5xl"
            style={{ color: "var(--text-primary)" }}
          >
            HEIC
            <span style={{ color: "var(--amber)" }}>{" → "}</span>
            WebP
          </h1>

          <p
            className="mx-auto mt-4 max-w-md text-base leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Convierte tus archivos HEIC a WebP de forma instantánea.
            Todo el procesamiento ocurre en tu navegador.
          </p>
        </div>

        {/* Quality Slider */}
        <div className="mb-8 rounded-xl border p-5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-secondary)" }}>
          <div className="flex items-center justify-between mb-3">
            <label
              className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-widest"
              style={{ color: "var(--text-secondary)" }}
            >
              Calidad WebP
            </label>
            <span
              className="font-[family-name:var(--font-jetbrains)] text-sm font-medium"
              style={{ color: "var(--amber)" }}
            >
              {Math.round(quality * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={quality}
            onChange={(e) => setQuality(parseFloat(e.target.value))}
            className="quality-slider w-full"
          />
          <div className="flex justify-between mt-2">
            <span className="font-[family-name:var(--font-jetbrains)] text-xs" style={{ color: "var(--text-muted)" }}>
              Más liviano
            </span>
            <span className="font-[family-name:var(--font-jetbrains)] text-xs" style={{ color: "var(--text-muted)" }}>
              Más calidad
            </span>
          </div>
        </div>

        {/* Drop Zone */}
        <DropZone onFilesAdded={handleFilesAdded} />

        {/* Clear button */}
        {files.length > 0 && (
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleClear}
              className="font-[family-name:var(--font-jetbrains)] text-xs uppercase tracking-wider transition-colors duration-200 hover:text-[var(--text-primary)]"
              style={{ color: "var(--text-muted)" }}
            >
              Limpiar todo
            </button>
          </div>
        )}

        {/* Gallery */}
        <Gallery files={files} quality={quality} />

        {/* Footer */}
        <footer className="mt-20 border-t pb-8 pt-6" style={{ borderColor: "var(--border-subtle)" }}>
          <p
            className="text-center font-[family-name:var(--font-jetbrains)] text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            Procesamiento 100% local — tus archivos nunca salen de tu dispositivo
          </p>
        </footer>
      </main>
    </div>
  );
}
