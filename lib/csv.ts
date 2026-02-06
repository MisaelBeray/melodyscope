import Papa from "papaparse";

export interface CsvTrack {
  trackUri: string;
  trackName: string;
  albumName: string;
  artistNames: string;
  releaseDate: string;
  durationMs: number;
  popularity: number;
  explicit: boolean;
  addedBy: string;
  addedAt: string;
  genres: string;
  recordLabel: string;
}

export interface PlaylistData {
  fileName: string;
  tracks: CsvTrack[];
  totalDurationMs: number;
  contributorIds: string[];
  tracksPerUser: Record<string, number>;
}

export function parseCsvFile(file: File): Promise<PlaylistData> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete(results) {
        const tracks: CsvTrack[] = results.data.map((row: unknown) => {
          const r = row as Record<string, string>;
          return {
            trackUri: r["Track URI"] ?? "",
            trackName: r["Track Name"] ?? "",
            albumName: r["Album Name"] ?? "",
            artistNames: r["Artist Name(s)"] ?? "",
            releaseDate: r["Release Date"] ?? "",
            durationMs: Number(r["Duration (ms)"]) || 0,
            popularity: Number(r["Popularity"]) || 0,
            explicit: r["Explicit"] === "true",
            addedBy: r["Added By"] ?? "",
            addedAt: r["Added At"] ?? "",
            genres: r["Genres"] ?? "",
            recordLabel: r["Record Label"] ?? "",
          };
        });

        const totalDurationMs = tracks.reduce(
          (sum, t) => sum + t.durationMs,
          0
        );

        const tracksPerUser: Record<string, number> = {};
        for (const t of tracks) {
          if (t.addedBy) {
            tracksPerUser[t.addedBy] = (tracksPerUser[t.addedBy] || 0) + 1;
          }
        }

        const contributorIds = Object.keys(tracksPerUser);

        const playlistName = file.name.replace(/\.csv$/i, "").replace(/_/g, " ");

        resolve({
          fileName: playlistName,
          tracks,
          totalDurationMs,
          contributorIds,
          tracksPerUser,
        });
      },
      error(error) {
        reject(error);
      },
    });
  });
}

export function formatDurationFromMs(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m ${seconds}s`;
}

export function formatTrackDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
