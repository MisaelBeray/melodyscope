import { cookies } from "next/headers";
import { getTokens } from "./auth";

const SPOTIFY_API_BASE = "https://api.spotify.com/v1";
const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";

export async function getValidAccessToken(): Promise<string> {
  const { accessToken, refreshToken, expiresAt } = await getTokens();

  // Token still valid (with 5-minute buffer)
  if (accessToken && expiresAt && Date.now() < expiresAt - 5 * 60 * 1000) {
    return accessToken;
  }

  // Need to refresh
  if (!refreshToken) {
    throw new Error("No refresh token available");
  }

  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(
          `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
        ).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to refresh token");
  }

  const data = await response.json();

  const cookieStore = await cookies();
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };

  cookieStore.set("spotify_access_token", data.access_token, {
    ...cookieOptions,
    maxAge: data.expires_in,
  });

  if (data.refresh_token) {
    cookieStore.set("spotify_refresh_token", data.refresh_token, {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  cookieStore.set(
    "spotify_token_expires_at",
    String(Date.now() + data.expires_in * 1000),
    {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 30,
    }
  );

  return data.access_token;
}

async function spotifyFetch(url: string): Promise<Response> {
  const token = await getValidAccessToken();

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 429) {
    const retryAfter = parseInt(
      response.headers.get("Retry-After") || "1",
      10
    );
    await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
    return spotifyFetch(url);
  }

  return response;
}

export interface SpotifyUser {
  id: string;
  display_name: string;
  images: { url: string; height: number; width: number }[];
  followers: { total: number };
  external_urls: { spotify: string };
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  description: string;
  public: boolean;
  collaborative: boolean;
  owner: { id: string; display_name: string };
  images: { url: string; height: number | null; width: number | null }[];
  tracks: { total: number };
  external_urls: { spotify: string };
}

export interface SpotifyTrackItem {
  added_at: string;
  added_by: { id: string };
  is_local: boolean;
  track: {
    id: string;
    name: string;
    uri: string;
    duration_ms: number;
    popularity: number;
    explicit: boolean;
    external_urls: { spotify: string };
    album: {
      name: string;
      release_date: string;
      images: { url: string; height: number; width: number }[];
    };
    artists: { name: string; id: string }[];
  } | null;
}

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  next: string | null;
}

export async function getUserProfile(): Promise<SpotifyUser> {
  const response = await spotifyFetch(`${SPOTIFY_API_BASE}/me`);
  if (!response.ok) throw new Error("Failed to fetch user profile");
  return response.json();
}

export async function getAllPlaylists(): Promise<SpotifyPlaylist[]> {
  const playlists: SpotifyPlaylist[] = [];
  let url: string | null = `${SPOTIFY_API_BASE}/me/playlists?limit=50`;

  while (url) {
    const response = await spotifyFetch(url);
    if (!response.ok) throw new Error("Failed to fetch playlists");
    const data: PaginatedResponse<SpotifyPlaylist> = await response.json();
    playlists.push(...data.items);
    url = data.next;
  }

  return playlists;
}

export async function getPlaylistTracks(
  playlistId: string
): Promise<SpotifyTrackItem[]> {
  const tracks: SpotifyTrackItem[] = [];
  let url: string | null = `${SPOTIFY_API_BASE}/playlists/${playlistId}/tracks?limit=50`;

  while (url) {
    const response = await spotifyFetch(url);
    if (!response.ok) throw new Error("Failed to fetch playlist tracks");
    const data: PaginatedResponse<SpotifyTrackItem> = await response.json();
    tracks.push(...data.items);
    url = data.next;
  }

  return tracks;
}
