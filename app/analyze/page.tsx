"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, Music, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ContributorAvatars } from "@/components/contributor-avatars";
import { TracksPerUser } from "@/components/tracks-per-user";
import { TrackFilters } from "@/components/track-filters";
import { TrackList } from "@/components/track-list";
import type { PlaylistData, CsvTrack } from "@/lib/csv";
import { formatDurationFromMs } from "@/lib/csv";

export default function AnalyzePage() {
  const router = useRouter();
  const [data, setData] = useState<PlaylistData | null>(null);
  const [userNames, setUserNames] = useState<Record<string, string>>({});
  const [userImages, setUserImages] = useState<Record<string, string | null>>({});
  const [loadingNames, setLoadingNames] = useState(true);
  const [filteredTracks, setFilteredTracks] = useState<CsvTrack[]>([]);

  const handleFilteredTracks = useCallback((tracks: CsvTrack[]) => {
    setFilteredTracks(tracks);
  }, []);

  useEffect(() => {
    const raw = sessionStorage.getItem("melodyscope_playlist");
    if (!raw) {
      router.push("/");
      return;
    }

    try {
      const parsed: PlaylistData = JSON.parse(raw);
      setData(parsed);
    } catch {
      router.push("/");
    }
  }, [router]);

  useEffect(() => {
    if (!data) return;

    async function fetchUserNames() {
      const names: Record<string, string> = {};
      const images: Record<string, string | null> = {};
      const promises = data!.contributorIds.map(async (id) => {
        try {
          const res = await fetch(`/api/spotify-user/${id}`);
          if (res.ok) {
            const json = await res.json();
            names[id] = json.name;
            images[id] = json.image ?? null;
          } else {
            names[id] = id.slice(0, 8) + "...";
            images[id] = null;
          }
        } catch {
          names[id] = id.slice(0, 8) + "...";
          images[id] = null;
        }
      });

      await Promise.all(promises);
      setUserNames(names);
      setUserImages(images);
      setLoadingNames(false);
    }

    fetchUserNames();
  }, [data]);

  if (!data) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="mx-auto max-w-5xl space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    );
  }

  const totalHours = data.totalDurationMs / 1000 / 3600;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center gap-4">
          <Button variant="ghost" size="sm" asChild className="cursor-pointer gap-2">
            <Link href="/">
              <ArrowLeft className="size-4" />
              Voltar
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">
              {data.fileName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {data.tracks.length} músicas &middot;{" "}
              {data.contributorIds.length} colaboradores
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 p-6">
        {/* Stats row */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Music className="size-4" />
                Total de Músicas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{data.tracks.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Clock className="size-4" />
                Duração Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {formatDurationFromMs(data.totalDurationMs)}
              </p>
              <p className="text-sm text-muted-foreground">
                {totalHours.toFixed(1)} horas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Users className="size-4" />
                Colaboradores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ContributorAvatars
                contributorIds={data.contributorIds}
                userNames={userNames}
                userImages={userImages}
                loading={loadingNames}
              />
            </CardContent>
          </Card>
        </div>

        {/* Tracks per user */}
        <TracksPerUser
          tracksPerUser={data.tracksPerUser}
          userNames={userNames}
          userImages={userImages}
          totalTracks={data.tracks.length}
          loading={loadingNames}
        />

        {/* Filters + Track list */}
        <TrackFilters
          tracks={data.tracks}
          contributorIds={data.contributorIds}
          userNames={userNames}
          userImages={userImages}
          loadingNames={loadingNames}
          onFilteredTracks={handleFilteredTracks}
        />

        <TrackList
          tracks={filteredTracks}
          userNames={userNames}
          loadingNames={loadingNames}
        />
      </main>
    </div>
  );
}
