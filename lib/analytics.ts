'use client';

import type { DeckItem } from './types';

export type SwipeDirection = 'right' | 'left';

export interface SwipeEvent {
  event: 'swipe';
  direction: SwipeDirection;
  itemId: string;
  itemName: string;
  isLocal: boolean;
  distanceMi: number | null;
  ts: string;
}

/**
 * Lightweight analytics. Fires a swipe event to /api/track (which just
 * console.logs server-side for now) and also logs client-side so it's
 * visible in the browser console during development.
 *
 * TODO: swap /api/track for a real analytics sink (PostHog, Segment, GA4...).
 */
export function trackSwipe(direction: SwipeDirection, deckItem: DeckItem): void {
  const payload: SwipeEvent = {
    event: 'swipe',
    direction,
    itemId: deckItem.item.id,
    itemName: deckItem.item.name,
    isLocal: deckItem.item.isLocal,
    distanceMi: deckItem.distanceMi,
    ts: new Date().toISOString(),
  };

  // Client-side visibility.
  // eslint-disable-next-line no-console
  console.log('[loveseat:swipe]', payload);

  if (typeof window === 'undefined') return;
  try {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
    } else {
      void fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      });
    }
  } catch {
    // Analytics must never break the swipe UX.
  }
}
