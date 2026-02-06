import { NextRequest, NextResponse } from "next/server";

const userCache = new Map<
  string,
  { name: string; image: string | null; fetchedAt: number }
>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id || !/^[a-zA-Z0-9]+$/.test(id)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  const cached = userCache.get(id);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
    return NextResponse.json({ id, name: cached.name, image: cached.image });
  }

  try {
    const response = await fetch(`https://open.spotify.com/user/${id}`, {
      headers: {
        "User-Agent":
          "Googlebot/2.1 (+http://www.google.com/bot.html)",
        Accept: "text/html",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { id, name: id.slice(0, 8) + "...", image: null },
        { status: 200 }
      );
    }

    const html = await response.text();

    let name: string | null = null;

    // Try og:title first (most reliable with Googlebot UA)
    const ogMatch = html.match(
      /<meta\s+property="og:title"\s+content="([^"]+)"/i
    );
    if (ogMatch) {
      name = ogMatch[1].trim();
    }

    // Fallback: extract from <title> tag: "Username on Spotify"
    if (!name) {
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch) {
        const titleText = titleMatch[1].trim();
        const cleaned = titleText
          .replace(/\s+on\s+Spotify\s*$/i, "")
          .replace(/\s*[\|–-]\s*Spotify\s*$/i, "")
          .trim();
        if (cleaned && cleaned.toLowerCase() !== "spotify" && !cleaned.includes("Web Player")) {
          name = cleaned;
        }
      }
    }

    // Fallback: try to extract from embedded JSON data
    if (!name) {
      const jsonMatch = html.match(/"name"\s*:\s*"([^"]+)"/);
      if (jsonMatch) {
        name = jsonMatch[1].trim();
      }
    }

    // Extract profile image from og:image
    let image: string | null = null;
    const imgMatch = html.match(
      /<meta\s+property="og:image"\s+content="([^"]+)"/i
    );
    if (imgMatch) {
      image = imgMatch[1]
        .trim()
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"');
    }

    const displayName = name || id.slice(0, 8) + "...";

    userCache.set(id, { name: displayName, image, fetchedAt: Date.now() });

    return NextResponse.json({ id, name: displayName, image });
  } catch {
    return NextResponse.json({ id, name: id.slice(0, 8) + "...", image: null });
  }
}
