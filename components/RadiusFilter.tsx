'use client';

import { useState } from 'react';
import type { Coords, RadiusMiles } from '@/lib/types';
import { lookupZip, SUPPORTED_ZIPS } from '@/lib/zipLookup';

const RADII: RadiusMiles[] = [10, 20, 50];

interface Props {
  radius: RadiusMiles;
  hasLocation: boolean;
  onChangeRadius: (r: RadiusMiles) => void;
  onChangeLocation: (coords: Coords) => void;
}

/** A settings/filter control: adjust search radius and re-set location by ZIP. */
export default function RadiusFilter({
  radius,
  hasLocation,
  onChangeRadius,
  onChangeLocation,
}: Props) {
  const [open, setOpen] = useState(false);
  const [zip, setZip] = useState('');
  const [error, setError] = useState<string | null>(null);

  function useMyLocation() {
    setError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Geolocation not available — enter a ZIP.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => onChangeLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError('Location blocked — enter a ZIP instead.'),
    );
  }

  function submitZip(e: React.FormEvent) {
    e.preventDefault();
    const coords = lookupZip(zip);
    if (!coords) {
      setError(`Unknown ZIP for MVP. Try: ${SUPPORTED_ZIPS.slice(0, 5).join(', ')}…`);
      return;
    }
    setError(null);
    onChangeLocation(coords);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Filters"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-lg transition hover:border-brand"
      >
        ⚙️
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-ink p-6 ring-1 ring-white/10 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setOpen(false)} className="text-white/50 hover:text-white">
                ✕
              </button>
            </div>

            <p className="text-sm font-semibold text-white/70">Search radius for local makers</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {RADII.map((r) => (
                <button
                  key={r}
                  onClick={() => onChangeRadius(r)}
                  className={`rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                    radius === r
                      ? 'bg-brand text-white'
                      : 'bg-white/5 text-white/70 hover:bg-white/10'
                  }`}
                >
                  {r} mi
                </button>
              ))}
            </div>
            {!hasLocation && (
              <p className="mt-2 text-xs text-white/45">
                Set a location below to see local pieces — radius only affects local listings.
              </p>
            )}

            <p className="mt-5 text-sm font-semibold text-white/70">Location</p>
            <div className="mt-2 flex gap-2">
              <form onSubmit={submitZip} className="flex flex-1 gap-2">
                <input
                  inputMode="numeric"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="ZIP e.g. 78704"
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm focus:border-brand focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-white/10 px-3 py-2.5 text-sm font-semibold hover:bg-white/20"
                >
                  Set
                </button>
              </form>
            </div>
            <button
              onClick={useMyLocation}
              className="mt-2 text-sm font-semibold text-brand-light hover:underline"
            >
              Use my current location
            </button>
            {error && <p className="mt-2 text-xs text-brand-light">{error}</p>}

            <button
              onClick={() => setOpen(false)}
              className="mt-6 w-full rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
