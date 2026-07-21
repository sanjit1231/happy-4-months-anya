'use client';

import type { FurnitureItem, SwipeStats } from '@/lib/types';

interface Props {
  stats: SwipeStats;
  totalSeen: number;
  likedItems: FurnitureItem[];
  onRestart: () => void;
}

export default function EndScreen({ stats, totalSeen, likedItems, onRestart }: Props) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
      <div className="text-6xl" aria-hidden>
        🎉
      </div>
      <h1 className="mt-6 text-2xl font-bold">You&apos;ve seen everything!</h1>
      <p className="mt-3 text-lg text-white/80">
        You liked <span className="font-bold text-brand-light">{stats.right}</span> out of{' '}
        <span className="font-bold">{totalSeen}</span> pieces.
      </p>

      {likedItems.length > 0 && (
        <div className="mt-6 w-full">
          <p className="mb-2 text-sm font-semibold text-white/60">Your likes</p>
          <ul className="max-h-48 space-y-1.5 overflow-y-auto no-scrollbar text-left">
            {likedItems.map((it) => (
              <li
                key={it.id}
                className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-sm"
              >
                <span className="truncate pr-2">{it.name}</span>
                <span className="shrink-0 font-semibold text-brand-light">
                  ${it.price.toLocaleString('en-US')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        onClick={onRestart}
        className="mt-8 w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition hover:bg-brand-dark"
      >
        Start over
      </button>
    </div>
  );
}
