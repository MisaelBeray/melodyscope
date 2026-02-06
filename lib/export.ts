import type { SpotifyTrackItem } from "./spotify";

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function generateCSV(tracks: SpotifyTrackItem[]): string {
  const headers = [
    "Track Name",
    "Artist(s)",
    "Album",
    "Duration",
    "Added At",
    "Spotify URI",
  ];

  const rows = tracks
    .filter((item) => item.track !== null)
    .map((item) => {
      const track = item.track!;
      return [
        escapeCSV(track.name),
        escapeCSV(track.artists.map((a) => a.name).join(", ")),
        escapeCSV(track.album.name),
        formatDuration(track.duration_ms),
        item.added_at,
        track.uri,
      ].join(",");
    });

  // UTF-8 BOM for Excel compatibility
  return "\uFEFF" + [headers.join(","), ...rows].join("\n");
}

export function downloadCSV(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
