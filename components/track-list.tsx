"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { ListMusic, ChevronDown } from "lucide-react";
import type { CsvTrack } from "@/lib/csv";
import { formatTrackDuration } from "@/lib/csv";

interface TrackListProps {
  tracks: CsvTrack[];
  userNames: Record<string, string>;
  loadingNames: boolean;
}

const PAGE_SIZE = 25;

export function TrackList({ tracks, userNames, loadingNames }: TrackListProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const visibleTracks = tracks.slice(0, visibleCount);
  const hasMore = visibleCount < tracks.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <ListMusic className="size-4" />
          Todas as Músicas ({tracks.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 text-center">#</TableHead>
                <TableHead>Música</TableHead>
                <TableHead className="hidden md:table-cell">Álbum</TableHead>
                <TableHead>Adicionada por</TableHead>
                <TableHead className="hidden sm:table-cell">Data</TableHead>
                <TableHead className="text-right">Duração</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleTracks.map((track, i) => {
                const addedByName = loadingNames
                  ? null
                  : userNames[track.addedBy] || track.addedBy.slice(0, 8);
                const addedDate = track.addedAt
                  ? new Date(track.addedAt).toLocaleDateString("pt-BR")
                  : "—";

                return (
                  <TableRow key={`${track.trackUri}-${i}`}>
                    <TableCell className="text-center text-muted-foreground">
                      {i + 1}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium leading-tight">
                          {track.trackName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {track.artistNames}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {track.albumName}
                    </TableCell>
                    <TableCell>
                      {loadingNames ? (
                        <Skeleton className="h-4 w-16" />
                      ) : (
                        <span className="text-sm">{addedByName}</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">
                      {addedDate}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatTrackDuration(track.durationMs)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {hasMore && (
          <div className="flex justify-center border-t border-border p-4">
            <Button
              variant="ghost"
              className="cursor-pointer gap-2"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            >
              <ChevronDown className="size-4" />
              Mostrar mais ({tracks.length - visibleCount} restantes)
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
