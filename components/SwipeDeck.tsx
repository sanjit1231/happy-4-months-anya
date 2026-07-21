'use client';

import { createRef, useEffect, useMemo, useRef, useState } from 'react';
import TinderCard from 'react-tinder-card';
import type { Coords, DeckItem, FurnitureItem, RadiusMiles, SwipeStats } from '@/lib/types';
import { getFurniture } from '@/lib/data';
import { buildDeck } from '@/lib/deck';
import { trackSwipe, type SwipeDirection } from '@/lib/analytics';
import {
  EMPTY_STATS,
  loadCoords,
  loadRadius,
  loadStats,
  saveCoords,
  saveRadius,
  saveStats,
} from '@/lib/storage';

import Card from './Card';
import LocationPrompt from './LocationPrompt';
import RadiusFilter from './RadiusFilter';
import EndScreen from './EndScreen';
import StyleReportModal from './StyleReportModal';

const STYLE_REPORT_THRESHOLD = 15;

// react-tinder-card ref surface (the library's own typings are loose).
interface TinderCardApi {
  swipe: (dir?: SwipeDirection) => Promise<void>;
  restoreCard: () => Promise<void>;
}

export default function SwipeDeck() {
  const allItems = useMemo(() => getFurniture(), []);

  // Hydration-safe: render nothing persisted until after mount.
  const [ready, setReady] = useState(false);
  const [located, setLocated] = useState(false);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [radius, setRadius] = useState<RadiusMiles>(20);
  const [stats, setStats] = useState<SwipeStats>(EMPTY_STATS);

  // Bumping this forces a fresh deck build + full remount of the card stack.
  const [deckVersion, setDeckVersion] = useState(0);

  // Session results (this run) — drive the end screen.
  const [sessionLikes, setSessionLikes] = useState<FurnitureItem[]>([]);
  const [sessionCount, setSessionCount] = useState(0);
  const swipedIdsRef = useRef<Set<string>>(new Set());

  const [styleOpen, setStyleOpen] = useState(false);
  const [styleShown, setStyleShown] = useState(false);

  // Load persisted prefs/stats once on mount.
  useEffect(() => {
    const savedCoords = loadCoords();
    setCoords(savedCoords);
    setRadius(loadRadius(20));
    setStats(loadStats());
    if (savedCoords) setLocated(true);
    setReady(true);
  }, []);

  // The deck for this run: national items always, local items within radius,
  // minus anything already swiped this session.
  const deck: DeckItem[] = useMemo(() => {
    if (!located) return [];
    return buildDeck(allItems, coords, radius).filter(
      (d) => !swipedIdsRef.current.has(d.item.id),
    );
    // deckVersion intentionally in deps to force a rebuild after swipe-set changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allItems, coords, radius, located, deckVersion]);

  const [currentIndex, setCurrentIndex] = useState(-1);
  const currentIndexRef = useRef(-1);

  const childRefs = useMemo(
    () => Array.from({ length: deck.length }, () => createRef<TinderCardApi>()),
    [deck.length, deckVersion],
  );

  // Reset the pointer to the top of the stack whenever the deck is rebuilt.
  const deckSig = `${deckVersion}|${deck.map((d) => d.item.id).join(',')}`;
  useEffect(() => {
    const top = deck.length - 1;
    setCurrentIndex(top);
    currentIndexRef.current = top;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckSig]);

  function persistStats(next: SwipeStats) {
    setStats(next);
    saveStats(next);
  }

  function bumpDeck() {
    setDeckVersion((v) => v + 1);
  }

  function onSwiped(direction: string, deckItem: DeckItem, index: number) {
    const dir: SwipeDirection = direction === 'right' ? 'right' : 'left';

    swipedIdsRef.current.add(deckItem.item.id);
    trackSwipe(dir, deckItem);

    // All-time persisted stats (localStorage).
    persistStats({
      total: stats.total + 1,
      right: dir === 'right' ? stats.right + 1 : stats.right,
      left: dir === 'left' ? stats.left + 1 : stats.left,
      likedIds:
        dir === 'right' && !stats.likedIds.includes(deckItem.item.id)
          ? [...stats.likedIds, deckItem.item.id]
          : stats.likedIds,
    });

    // This-run counters for the end screen.
    setSessionCount((c) => c + 1);
    if (dir === 'right') {
      setSessionLikes((likes) => [...likes, deckItem.item]);
      openItemLink(deckItem.item);
    }

    currentIndexRef.current = index - 1;
    setCurrentIndex(index - 1);
  }

  function openItemLink(item: FurnitureItem) {
    const url = item.isLocal ? item.contactUrl : item.affiliateUrl;
    // Opens the affiliate / contact link in a new tab. (Popup blockers may
    // stop this on a drag-gesture; the ✓ button is a direct user action.)
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  async function buttonSwipe(dir: SwipeDirection) {
    const idx = currentIndexRef.current;
    if (idx < 0 || idx >= deck.length) return;
    await childRefs[idx]?.current?.swipe(dir);
  }

  // Style-report upsell after enough swipes (once per session).
  useEffect(() => {
    if (sessionCount >= STYLE_REPORT_THRESHOLD && !styleShown) {
      setStyleOpen(true);
      setStyleShown(true);
    }
  }, [sessionCount, styleShown]);

  function changeRadius(r: RadiusMiles) {
    setRadius(r);
    saveRadius(r);
    bumpDeck(); // re-filter remaining cards to the new radius
  }

  function changeLocation(next: Coords) {
    swipedIdsRef.current = new Set(); // new location => fresh deck
    setSessionLikes([]);
    setSessionCount(0);
    setStyleShown(false);
    setCoords(next);
    saveCoords(next);
    setLocated(true);
    bumpDeck();
  }

  function restart() {
    swipedIdsRef.current = new Set();
    setSessionLikes([]);
    setSessionCount(0);
    setStyleShown(false);
    bumpDeck();
  }

  if (!ready) {
    return <div className="flex flex-1 items-center justify-center text-white/40">Loading…</div>;
  }

  if (!located) {
    return (
      <LocationPrompt
        onResolved={changeLocation}
        onSkip={() => {
          setLocated(true);
          bumpDeck();
        }}
      />
    );
  }

  const finished = deck.length === 0 || currentIndex < 0;

  return (
    <div className="flex flex-1 flex-col">
      {/* Sub-header: count + filter */}
      <div className="flex items-center justify-between px-5 pb-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/40">
          {coords ? 'Local + national' : 'National retailers'} ·{' '}
          {finished ? 0 : currentIndex + 1} left
        </p>
        <RadiusFilter
          radius={radius}
          hasLocation={!!coords}
          onChangeRadius={changeRadius}
          onChangeLocation={changeLocation}
        />
      </div>

      {finished ? (
        <EndScreen
          stats={stats}
          totalSeen={sessionCount}
          likedItems={sessionLikes}
          onRestart={restart}
        />
      ) : (
        <>
          {/* Card stack */}
          <div className="relative mx-5 flex-1">
            {deck.map((deckItem, index) => (
              <TinderCard
                ref={childRefs[index]}
                key={`${deckVersion}:${deckItem.item.id}`}
                onSwipe={(dir) => onSwiped(dir, deckItem, index)}
                preventSwipe={['up', 'down']}
                className="swipe-card"
              >
                <Card deckItem={deckItem} />
              </TinderCard>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-6 px-5 py-6">
            <button
              onClick={() => buttonSwipe('left')}
              aria-label="Pass"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl text-ink shadow-card transition hover:scale-105 active:scale-95"
            >
              ✕
            </button>
            <button
              onClick={() => buttonSwipe('right')}
              aria-label="Like"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-2xl text-white shadow-card transition hover:scale-105 active:scale-95"
            >
              ✓
            </button>
          </div>
        </>
      )}

      <StyleReportModal open={styleOpen} onClose={() => setStyleOpen(false)} />
    </div>
  );
}
