"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExportButton } from "@/components/export-button";
import { generateCSV, downloadCSV } from "@/lib/export";
import type { SpotifyPlaylist, SpotifyTrackItem } from "@/lib/spotify";
import { Download, Loader2 } from "lucide-react";

export function PlaylistTable() {
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportingAll, setExportingAll] = useState(false);

  useEffect(() => {
    async function fetchPlaylists() {
      try {
        const response = await fetch("/api/spotify/playlists");
        if (!response.ok) throw new Error("Failed to fetch playlists");
        const data: SpotifyPlaylist[] = await response.json();
        setPlaylists(data);
      } catch (error) {
        console.error("Failed to fetch playlists:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchPlaylists();
  }, []);

  async function handleExportAll() {
    setExportingAll(true);
    try {
      for (const playlist of playlists) {
        const response = await fetch(
          `/api/spotify/playlists/${playlist.id}/tracks`
        );
        if (!response.ok) continue;
        const tracks: SpotifyTrackItem[] = await response.json();
        const csv = generateCSV(tracks);
        downloadCSV(csv, playlist.name);
        // Small delay between downloads
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
    } catch (error) {
      console.error("Export all failed:", error);
    } finally {
      setExportingAll(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="size-12 rounded" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="ml-auto h-4 w-24" />
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-8 w-20" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-end">
        <Button
          onClick={handleExportAll}
          disabled={exportingAll}
          variant="outline"
          className="cursor-pointer gap-2"
        >
          {exportingAll ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Export All
        </Button>
      </div>

      <div className="rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16"></TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead className="text-right">Tracks</TableHead>
              <TableHead className="w-28"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {playlists.map((playlist) => (
              <TableRow key={playlist.id}>
                <TableCell>
                  {playlist.images?.[0]?.url ? (
                    <Image
                      src={playlist.images[0].url}
                      alt={playlist.name}
                      width={48}
                      height={48}
                      className="rounded"
                    />
                  ) : (
                    <div className="flex size-12 items-center justify-center rounded bg-muted text-muted-foreground">
                      ?
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <a
                    href={playlist.external_urls.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#1DB954] hover:underline"
                  >
                    {playlist.name}
                  </a>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {playlist.owner.display_name || playlist.owner.id}
                </TableCell>
                <TableCell className="text-right">
                  {playlist.tracks.total}
                </TableCell>
                <TableCell>
                  <ExportButton
                    playlistId={playlist.id}
                    playlistName={playlist.name}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
