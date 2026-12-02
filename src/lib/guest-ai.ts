import OpenAI from "openai";
import { NextResponse } from "next/server";
export function guestAIError(error: unknown) {
  if (error instanceof OpenAI.APIError && error.status === 429)
    return NextResponse.json(
      {
        error:
          "AI trial is temporarily unavailable because its usage or budget limit was reached. Please try again later.",
      },
      { status: 429 },
    );
  return NextResponse.json(
    { error: "Your buddy couldn’t connect right now. Please try again later." },
    { status: 502 },
  );
}
export function guestAIGuard(request: Request) {
  if (process.env.GUEST_AI_ENABLED !== "true" || !process.env.OPENAI_API_KEY)
    return NextResponse.json(
      { error: "AI trial is not available right now." },
      { status: 503 },
    );
  const origin = request.headers.get("origin");
  // Next.js can construct request.url using the server bind address (0.0.0.0)
  // locally. Host identifies the site the browser actually requested.
  const requestUrl = new URL(request.url);
  const host = request.headers.get("host");
  let sameOrigin = !origin;
  try {
    const expected = host
      ? new URL(`${requestUrl.protocol}//${host}`).origin
      : requestUrl.origin;
    sameOrigin = !origin || new URL(origin).origin === expected;
  } catch {
    sameOrigin = false;
  }
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    !sameOrigin
  )
    return NextResponse.json(
      { error: "Please use the trial from this website." },
      { status: 403 },
    );
  return null;
}
