import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getUserProfile, getAllPlaylists } from "@/lib/spotify";
import { UserHeader } from "@/components/user-header";
import { PlaylistTable } from "@/components/playlist-table";

export default async function DashboardPage() {
  const authenticated = await isAuthenticated();

  if (!authenticated) {
    redirect("/");
  }

  try {
    const [user, playlists] = await Promise.all([
      getUserProfile(),
      getAllPlaylists(),
    ]);

    return (
      <div className="min-h-screen bg-background">
        <UserHeader user={user} playlistCount={playlists.length} />
        <PlaylistTable />
      </div>
    );
  } catch {
    redirect("/");
  }
}
