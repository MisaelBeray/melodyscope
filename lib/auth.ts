import { cookies } from "next/headers";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function getTokens() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("spotify_access_token")?.value;
  const refreshToken = cookieStore.get("spotify_refresh_token")?.value;
  const expiresAt = cookieStore.get("spotify_token_expires_at")?.value;

  return {
    accessToken: accessToken ?? null,
    refreshToken: refreshToken ?? null,
    expiresAt: expiresAt ? Number(expiresAt) : null,
  };
}

export async function setTokens(
  accessToken: string,
  refreshToken: string,
  expiresIn: number
) {
  const cookieStore = await cookies();

  cookieStore.set("spotify_access_token", accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: expiresIn,
  });

  cookieStore.set("spotify_refresh_token", refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  cookieStore.set(
    "spotify_token_expires_at",
    String(Date.now() + expiresIn * 1000),
    {
      ...COOKIE_OPTIONS,
      maxAge: 60 * 60 * 24 * 30,
    }
  );
}

export async function clearTokens() {
  const cookieStore = await cookies();
  cookieStore.delete("spotify_access_token");
  cookieStore.delete("spotify_refresh_token");
  cookieStore.delete("spotify_token_expires_at");
  cookieStore.delete("spotify_auth_state");
}

export async function isAuthenticated() {
  const { accessToken, refreshToken } = await getTokens();
  return !!(accessToken || refreshToken);
}
