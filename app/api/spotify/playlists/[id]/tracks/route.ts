import { NextResponse, NextRequest } from "next/server";
import { getPlaylistTracks } from "@/lib/spotify";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const tracks = await getPlaylistTracks(id);
    return NextResponse.json(tracks);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch tracks" },
      { status: 500 }
    );
  }
}
