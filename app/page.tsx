'use client';

import dynamic from 'next/dynamic';

// react-tinder-card touches the DOM and we read localStorage on mount, so the
// deck is a client-only component.
const SwipeDeck = dynamic(() => import('@/components/SwipeDeck'), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center text-white/40">Loading…</div>
  ),
});

export default function HomePage() {
  return <SwipeDeck />;
}
