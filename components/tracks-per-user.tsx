"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3 } from "lucide-react";

interface TracksPerUserProps {
  tracksPerUser: Record<string, number>;
  userNames: Record<string, string>;
  userImages: Record<string, string | null>;
  totalTracks: number;
  loading: boolean;
}

export function TracksPerUser({
  tracksPerUser,
  userNames,
  userImages,
  totalTracks,
  loading,
}: TracksPerUserProps) {
  const sorted = Object.entries(tracksPerUser).sort(([, a], [, b]) => b - a);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <BarChart3 className="size-4" />
          Músicas por Colaborador
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {sorted.map(([userId, count]) => {
          const percentage = (count / totalTracks) * 100;
          const name = loading ? null : userNames[userId] || userId.slice(0, 8);
          const image = userImages[userId];

          return (
            <div key={userId} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                {loading ? (
                  <Skeleton className="h-4 w-24" />
                ) : (
                  <div className="flex items-center gap-2">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt={name || ""}
                        className="size-5 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <Avatar className="size-5">
                        <AvatarFallback className="text-[10px]">
                          {name?.slice(0, 1).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <span className="font-medium">{name}</span>
                  </div>
                )}
                <span className="text-muted-foreground">
                  {count} {count === 1 ? "música" : "músicas"} ({percentage.toFixed(0)}%)
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-[#1DB954] transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
