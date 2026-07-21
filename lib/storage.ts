'use client';

import type { SwipeStats, Coords, RadiusMiles } from './types';

const STATS_KEY = 'loveseat:stats';
const COORDS_KEY = 'loveseat:coords';
const RADIUS_KEY = 'loveseat:radius';

export const EMPTY_STATS: SwipeStats = {
  total: 0,
  right: 0,
  left: 0,
  likedIds: [],
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadStats(): SwipeStats {
  if (typeof window === 'undefined') return EMPTY_STATS;
  return safeParse<SwipeStats>(window.localStorage.getItem(STATS_KEY), EMPTY_STATS);
}

export function saveStats(stats: SwipeStats): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function clearStats(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STATS_KEY);
}

export function loadCoords(): Coords | null {
  if (typeof window === 'undefined') return null;
  return safeParse<Coords | null>(window.localStorage.getItem(COORDS_KEY), null);
}

export function saveCoords(coords: Coords | null): void {
  if (typeof window === 'undefined') return;
  if (coords) {
    window.localStorage.setItem(COORDS_KEY, JSON.stringify(coords));
  } else {
    window.localStorage.removeItem(COORDS_KEY);
  }
}

export function loadRadius(fallback: RadiusMiles = 20): RadiusMiles {
  if (typeof window === 'undefined') return fallback;
  return safeParse<RadiusMiles>(window.localStorage.getItem(RADIUS_KEY), fallback);
}

export function saveRadius(radius: RadiusMiles): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(RADIUS_KEY, JSON.stringify(radius));
}
