'use client';

import { useState } from 'react';
import type { Coords } from '@/lib/types';
import { lookupZip, SUPPORTED_ZIPS } from '@/lib/zipLookup';

interface Props {
  onResolved: (coords: Coords) => void;
  /** Continue without a location — national items only. */
  onSkip: () => void;
}

export default function LocationPrompt({ onResolved, onSkip }: Props) {
  const [mode, setMode] = useState<'ask' | 'zip'>('ask');
  const [zip, setZip] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  function requestGeolocation() {
    setError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setMode('zip');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onResolved({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        // Denied or unavailable — fall back to manual ZIP entry.
        setLocating(false);
        setMode('zip');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }

  function submitZip(e: React.FormEvent) {
    e.preventDefault();
    const coords = lookupZip(zip);
    if (!coords) {
      setError(
        `We don't have that ZIP in the MVP lookup yet. Try one of: ${SUPPORTED_ZIPS.slice(0, 6).join(', ')}…`,
      );
      return;
    }
    onResolved(coords);
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
      <div className="text-6xl" aria-hidden>
        📍
      </div>

      {mode === 'ask' ? (
        <>
          <h1 className="mt-6 text-2xl font-bold">Find furniture near you</h1>
          <p className="mt-3 text-white/70">
            Share your location so we can mix in one-of-a-kind pieces from local makers and
            sellers around you — not just the big retailers.
          </p>
          <button
            onClick={requestGeolocation}
            disabled={locating}
            className="mt-8 w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
          >
            {locating ? 'Locating…' : 'Use my location'}
          </button>
          <button
            onClick={() => setMode('zip')}
            className="mt-3 text-sm font-semibold text-white/60 underline-offset-4 hover:text-white hover:underline"
          >
            Enter a ZIP code instead
          </button>
          <button
            onClick={onSkip}
            className="mt-6 text-xs text-white/40 hover:text-white/70"
          >
            Skip — just show me national retailers
          </button>
        </>
      ) : (
        <>
          <h1 className="mt-6 text-2xl font-bold">What&apos;s your ZIP?</h1>
          <p className="mt-3 text-white/70">
            No problem. Pop in a ZIP code and we&apos;ll find local pieces around it.
          </p>
          <form onSubmit={submitZip} className="mt-8 w-full">
            <input
              inputMode="numeric"
              autoFocus
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              placeholder="e.g. 78704"
              className="w-full rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5 text-center text-lg tracking-widest text-white placeholder:text-white/30 focus:border-brand focus:outline-none"
            />
            {error && <p className="mt-3 text-sm text-brand-light">{error}</p>}
            <button
              type="submit"
              className="mt-4 w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition hover:bg-brand-dark"
            >
              Show me furniture
            </button>
          </form>
          <button
            onClick={onSkip}
            className="mt-6 text-xs text-white/40 hover:text-white/70"
          >
            Skip — just show me national retailers
          </button>
        </>
      )}
    </div>
  );
}
