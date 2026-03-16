"use client";

import FileCard from "./FileCard";

interface GalleryProps {
  files: File[];
  quality: number;
}

export default function Gallery({ files, quality }: GalleryProps) {
  if (files.length === 0) return null;

  return (
    <div className="mt-12 w-full">
      <div className="mb-6 flex items-center justify-between">
        <h2
          className="font-[family-name:var(--font-jetbrains)] text-sm uppercase tracking-widest"
          style={{ color: "var(--text-secondary)" }}
        >
          Archivos convertidos
        </h2>
        <span
          className="font-[family-name:var(--font-jetbrains)] text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          {files.length} {files.length === 1 ? "archivo" : "archivos"}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {files.map((file, i) => (
          <FileCard key={`${file.name}-${file.lastModified}-${i}`} file={file} index={i} quality={quality} />
        ))}
      </div>
    </div>
  );
}
