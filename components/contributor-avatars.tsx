"use client";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

interface ContributorAvatarsProps {
  contributorIds: string[];
  userNames: Record<string, string>;
  userImages: Record<string, string | null>;
  loading: boolean;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_COLORS = [
  "bg-[#1DB954] text-black",
  "bg-[#E91429] text-white",
  "bg-[#509BF5] text-white",
  "bg-[#F59B23] text-black",
  "bg-[#AF2896] text-white",
  "bg-[#1E3264] text-white",
];

export function ContributorAvatars({
  contributorIds,
  userNames,
  userImages,
  loading,
}: ContributorAvatarsProps) {
  if (loading) {
    return (
      <div className="flex items-center gap-2">
        {contributorIds.map((id) => (
          <Skeleton key={id} className="size-8 rounded-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {contributorIds.map((id, i) => {
        const name = userNames[id] || id.slice(0, 8);
        const image = userImages[id];
        const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
        return (
          <a
            key={id}
            href={`https://open.spotify.com/user/${id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-3 transition-colors hover:bg-muted"
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={name}
                className="size-6 shrink-0 rounded-full object-cover"
              />
            ) : (
              <Avatar className="size-6">
                <AvatarFallback className={`text-xs ${color}`}>
                  {getInitials(name)}
                </AvatarFallback>
              </Avatar>
            )}
            <span className="text-sm font-medium">{name}</span>
          </a>
        );
      })}
    </div>
  );
}
