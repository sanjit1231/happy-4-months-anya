import { NextResponse } from 'next/server';

// Lightweight analytics sink. For now it just logs server-side.
// TODO: forward to a real analytics pipeline (PostHog / Segment / GA4 / a DB).
export async function POST(request: Request) {
  try {
    const body = await request.json();
    // eslint-disable-next-line no-console
    console.log('[loveseat:track]', JSON.stringify(body));
  } catch {
    // eslint-disable-next-line no-console
    console.log('[loveseat:track] received non-JSON or empty body');
  }
  return NextResponse.json({ ok: true });
}
