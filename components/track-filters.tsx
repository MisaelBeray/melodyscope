"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import type { CsvTrack } from "@/lib/csv";

interface TrackFiltersProps {
  tracks: CsvTrack[];
  contributorIds: string[];
  userNames: Record<string, string>;
  userImages: Record<string, string | null>;
  loadingNames: boolean;
  onFilteredTracks: (tracks: CsvTrack[]) => void;
}

export function TrackFilters({
  tracks,
  contributorIds,
  userNames,
  userImages,
  loadingNames,
  onFilteredTracks,
}: TrackFiltersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 300);

  // Apply filters whenever debounced query or selected user changes
  useFilteredTracks(tracks, debouncedQuery, selectedUser, onFilteredTracks);

  const hasFilters = searchQuery !== "" || selectedUser !== null;

  function clearFilters() {
    setSearchQuery("");
    setSelectedUser(null);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por música ou álbum..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSelectedUser(null)}
          className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
            selectedUser === null
              ? "border-[#1DB954] bg-[#1DB954]/10 text-[#1DB954]"
              : "border-border text-muted-foreground hover:bg-muted"
          }`}
        >
          Todos
        </button>

        {loadingNames
          ? contributorIds.map((id) => (
              <Skeleton key={id} className="h-8 w-20 rounded-full" />
            ))
          : contributorIds.map((id) => {
              const name = userNames[id] || id.slice(0, 8);
              const image = userImages[id];
              const isSelected = selectedUser === id;
              return (
                <button
                  key={id}
                  onClick={() => setSelectedUser(isSelected ? null : id)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full border py-1 pl-1 pr-3 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-[#1DB954] bg-[#1DB954]/10 text-[#1DB954]"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt={name}
                      className="size-5 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[10px]">
                      {name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  {name}
                </button>
              );
            })}

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 cursor-pointer gap-1 text-xs text-muted-foreground"
          >
            <X className="size-3" />
            Limpar
          </Button>
        )}
      </div>
    </div>
  );
}

// Separate hook to avoid re-rendering the whole component on every keystroke
import { useEffect, useRef } from "react";

function useFilteredTracks(
  tracks: CsvTrack[],
  query: string,
  userId: string | null,
  onFilteredTracks: (tracks: CsvTrack[]) => void
) {
  const onFilteredRef = useRef(onFilteredTracks);
  onFilteredRef.current = onFilteredTracks;

  useEffect(() => {
    let filtered = tracks;

    if (userId) {
      filtered = filtered.filter((t) => t.addedBy === userId);
    }

    if (query) {
      const lower = query.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.trackName.toLowerCase().includes(lower) ||
          t.albumName.toLowerCase().includes(lower) ||
          t.artistNames.toLowerCase().includes(lower)
      );
    }

    onFilteredRef.current(filtered);
  }, [tracks, query, userId]);
}
