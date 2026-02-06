import { clearTokens } from "@/lib/auth";
import { NextResponse, NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  await clearTokens();
  return NextResponse.redirect(new URL("/", request.url));
}
