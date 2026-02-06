import { NextResponse } from "next/server";
import { getAllPlaylists } from "@/lib/spotify";

export async function GET() {
  try {
    const playlists = await getAllPlaylists();
    return NextResponse.json(playlists);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch playlists" },
      { status: 500 }
    );
  }
}
