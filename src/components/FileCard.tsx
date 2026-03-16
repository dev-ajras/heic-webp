"use client";

import { useEffect, useState, useRef } from "react";

type ConversionStatus = "pending" | "converting" | "done" | "error";

interface FileCardProps {
  file: File;
  index: number;
  quality: number;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export default function FileCard({ file, index, quality }: FileCardProps) {
  const [status, setStatus] = useState<ConversionStatus>("pending");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [webpBlob, setWebpBlob] = useState<Blob | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const convertedRef = useRef(false);

  useEffect(() => {
    if (convertedRef.current) return;
    convertedRef.current = true;

    const canvasToWebp = (sourceBlob: Blob, q: number): Promise<Blob> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        const srcUrl = URL.createObjectURL(sourceBlob);
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) { URL.revokeObjectURL(srcUrl); reject(new Error("No canvas context")); return; }
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(
            (b) => {
              URL.revokeObjectURL(srcUrl);
              b ? resolve(b) : reject(new Error("Error al exportar WebP"));
            },
            "image/webp",
            q
          );
        };
        img.onerror = () => {
          URL.revokeObjectURL(srcUrl);
          reject(new Error("El navegador no puede decodificar este HEIC. Probá en Safari."));
        };
        img.src = srcUrl;
      });
    };

    const convert = async () => {
      setStatus("converting");
      try {
        let pngBlob: Blob | null = null;

        // Step 1: Try decoding HEIC to PNG with heic2any
        try {
          const heic2any = (await import("heic2any")).default;
          const result = await heic2any({
            blob: file,
            toType: "image/png",
          });
          pngBlob = Array.isArray(result) ? result[0] : result;
        } catch {
          // heic2any failed — try native browser decoding (works in Safari on macOS)
        }

        // Step 2: Convert to WebP via Canvas
        const sourceBlob = pngBlob || file;
        const blob = await canvasToWebp(sourceBlob, quality);

        const url = URL.createObjectURL(blob);
        setWebpBlob(blob);
        setPreviewUrl(url);
        setStatus("done");
      } catch (err) {
        console.error("Conversion error:", err);
        const msg = err instanceof Error
          ? err.message
          : "Error en la conversión. Verificá que el archivo sea HEIC válido.";
        setErrorMsg(msg);
        setStatus("error");
      }
    };

    convert();

    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  const handleDownload = () => {
    if (!webpBlob || !previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = file.name.replace(/\.heic$/i, ".webp");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const savings =
    webpBlob && file.size > 0
      ? Math.round(((file.size - webpBlob.size) / file.size) * 100)
      : 0;

  return (
    <div
      className="animate-fade-up overflow-hidden rounded-xl border bg-[var(--bg-card)]"
      style={{
        borderColor: "var(--border-subtle)",
        animationDelay: `${index * 100}ms`,
      }}
    >
      {/* Preview area */}
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-secondary)]">
        {status === "done" && previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt={file.name}
            className="h-full w-full object-cover"
          />
        ) : status === "converting" ? (
          <div className="flex h-full w-full items-center justify-center">
            <div className="relative">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--amber)"
                strokeWidth="1.5"
                className="animate-spin-slow"
              >
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
            </div>
          </div>
        ) : status === "error" ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--red)"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            <p className="text-center text-xs" style={{ color: "var(--red)" }}>
              {errorMsg}
            </p>
          </div>
        ) : null}

        {/* Converting overlay with progress stripe */}
        {status === "converting" && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5">
            <div
              className="progress-stripe h-full w-full"
              style={{ backgroundColor: "var(--amber-dim)" }}
            />
          </div>
        )}
      </div>

      {/* Info bar */}
      <div className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p
            className="truncate font-[family-name:var(--font-jetbrains)] text-sm font-medium"
            style={{ color: "var(--text-primary)" }}
          >
            {file.name.replace(/\.heic$/i, ".webp")}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span
              className="font-[family-name:var(--font-jetbrains)] text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              {formatBytes(file.size)}
            </span>
            {status === "done" && webpBlob && (
              <>
                <span style={{ color: "var(--text-muted)" }}>→</span>
                <span
                  className="font-[family-name:var(--font-jetbrains)] text-xs"
                  style={{ color: "var(--amber)" }}
                >
                  {formatBytes(webpBlob.size)}
                </span>
                {savings > 0 && (
                  <span
                    className="rounded-full px-2 py-0.5 font-[family-name:var(--font-jetbrains)] text-xs font-medium"
                    style={{
                      color: "var(--green)",
                      backgroundColor: "rgba(74, 222, 128, 0.1)",
                    }}
                  >
                    -{savings}%
                  </span>
                )}
              </>
            )}
            {status === "converting" && (
              <span
                className="font-[family-name:var(--font-jetbrains)] text-xs"
                style={{ color: "var(--amber)" }}
              >
                Convirtiendo...
              </span>
            )}
          </div>
        </div>

        {status === "done" && (
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 rounded-lg px-4 py-2 font-[family-name:var(--font-jetbrains)] text-xs font-medium transition-all duration-200 hover:brightness-110 active:scale-95"
            style={{
              backgroundColor: "var(--amber)",
              color: "var(--bg-primary)",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Descargar
          </button>
        )}
      </div>
    </div>
  );
}
