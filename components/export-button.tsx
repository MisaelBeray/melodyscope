"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { generateCSV, downloadCSV } from "@/lib/export";
import type { SpotifyTrackItem } from "@/lib/spotify";
import { Download, Loader2 } from "lucide-react";

interface ExportButtonProps {
  playlistId: string;
  playlistName: string;
}

export function ExportButton({ playlistId, playlistName }: ExportButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/spotify/playlists/${playlistId}/tracks`
      );
      if (!response.ok) throw new Error("Failed to fetch tracks");
      const tracks: SpotifyTrackItem[] = await response.json();
      const csv = generateCSV(tracks);
      downloadCSV(csv, playlistName);
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="default"
      size="sm"
      onClick={handleExport}
      disabled={loading}
      className="cursor-pointer gap-2 bg-[#1DB954] text-black hover:bg-[#1ed760]"
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Download className="size-4" />
      )}
      Export
    </Button>
  );
}
