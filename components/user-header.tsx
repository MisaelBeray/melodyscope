import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { SpotifyUser } from "@/lib/spotify";

interface UserHeaderProps {
  user: SpotifyUser;
  playlistCount: number;
}

export function UserHeader({ user, playlistCount }: UserHeaderProps) {
  const avatarUrl = user.images?.[0]?.url;
  const initials = user.display_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="flex items-center justify-between border-b border-border px-6 py-4">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-foreground">MelodyScope</h1>
        <span className="text-muted-foreground">
          {playlistCount} playlists
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarImage src={avatarUrl} alt={user.display_name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium text-foreground">
            {user.display_name}
          </span>
        </div>

        <Button variant="outline" size="sm" asChild>
          <Link href="/api/auth/logout">Log Out</Link>
        </Button>
      </div>
    </header>
  );
}
