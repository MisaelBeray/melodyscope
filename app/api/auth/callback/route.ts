import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { setTokens } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const cookieStore = await cookies();
  const storedState = cookieStore.get("spotify_auth_state")?.value;

  // Validate CSRF state
  if (!state || state !== storedState) {
    return NextResponse.redirect(
      new URL("/?error=state_mismatch", request.url)
    );
  }

  cookieStore.delete("spotify_auth_state");

  if (error || !code) {
    return NextResponse.redirect(
      new URL(`/?error=${error || "no_code"}`, request.url)
    );
  }

  // Exchange code for tokens
  const tokenResponse = await fetch(
    "https://accounts.spotify.com/api/token",
    {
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
        grant_type: "authorization_code",
        code,
        redirect_uri: process.env.SPOTIFY_REDIRECT_URI!,
      }),
    }
  );

  if (!tokenResponse.ok) {
    return NextResponse.redirect(
      new URL("/?error=token_exchange_failed", request.url)
    );
  }

  const tokenData = await tokenResponse.json();

  await setTokens(
    tokenData.access_token,
    tokenData.refresh_token,
    tokenData.expires_in
  );

  return NextResponse.redirect(new URL("/dashboard", request.url));
}
