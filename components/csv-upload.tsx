"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseCsvFile } from "@/lib/csv";

export function CsvUpload() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.endsWith(".csv")) {
        setError("Selecione um arquivo CSV válido.");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const data = await parseCsvFile(file);

        if (data.tracks.length === 0) {
          setError("O arquivo CSV não contém músicas.");
          setLoading(false);
          return;
        }

        sessionStorage.setItem("melodyscope_playlist", JSON.stringify(data));
        router.push("/analyze");
      } catch {
        setError("Erro ao processar o arquivo CSV.");
        setLoading(false);
      }
    },
    [router]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8">
        <Loader2 className="size-8 animate-spin text-[#1DB954]" />
        <p className="text-sm text-muted-foreground">
          Processando playlist...
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex w-full cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-8 transition-colors ${
          dragging
            ? "border-[#1DB954] bg-[#1DB954]/5"
            : "border-border hover:border-muted-foreground/50"
        }`}
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          {dragging ? (
            <FileSpreadsheet className="size-6 text-[#1DB954]" />
          ) : (
            <Upload className="size-6 text-muted-foreground" />
          )}
        </div>

        <div className="text-center">
          <p className="text-sm font-medium text-foreground">
            Arraste seu CSV ou clique para selecionar
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Exporte sua playlist pelo{" "}
            <a
              href="https://exportify.net"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1DB954] hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              Exportify
            </a>
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={handleChange}
          className="hidden"
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        variant="outline"
        size="sm"
        className="cursor-pointer gap-2"
        onClick={() => inputRef.current?.click()}
      >
        <FileSpreadsheet className="size-4" />
        Selecionar arquivo CSV
      </Button>
    </div>
  );
}
