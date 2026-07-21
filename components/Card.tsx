'use client';

import { useState } from 'react';
import type { DeckItem } from '@/lib/types';
import { formatDistance } from '@/lib/haversine';

// Neutral gradient placeholder shown if an Unsplash image fails to load,
// so the demo never renders a broken image.
const FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='#f4a08f'/><stop offset='1' stop-color='#c94b37'/>
      </linearGradient></defs>
      <rect width='800' height='1000' fill='url(#g)'/>
      <text x='400' y='510' font-family='sans-serif' font-size='120' fill='rgba(255,255,255,0.6)'
        text-anchor='middle'>🛋️</text>
    </svg>`,
  );

function priceLabel(price: number): string {
  return `$${price.toLocaleString('en-US')}`;
}

export default function Card({ deckItem }: { deckItem: DeckItem }) {
  const { item, distanceMi } = deckItem;
  const [src, setSrc] = useState(item.imageUrl);

  const source = item.isLocal ? item.sellerName : item.retailer;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl bg-ink shadow-card select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={item.name}
        draggable={false}
        onError={() => setSrc(FALLBACK)}
        className="h-full w-full object-cover"
      />

      {/* Badge: local vs retailer */}
      <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide backdrop-blur ${
            item.isLocal ? 'bg-brand text-white' : 'bg-white/85 text-ink'
          }`}
        >
          {item.isLocal ? 'Local maker' : 'Retailer'}
        </span>
        {item.isLocal && distanceMi !== null && (
          <span className="rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            📍 {formatDistance(distanceMi)}
          </span>
        )}
      </div>

      {/* Gradient + info footer */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 pt-16">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-bold leading-tight">{item.name}</h2>
            <p className="mt-0.5 truncate text-sm text-white/75">{source}</p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-2xl font-extrabold text-brand-light">{priceLabel(item.price)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
