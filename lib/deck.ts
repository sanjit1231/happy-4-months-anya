import type { Coords, DeckItem, FurnitureItem, RadiusMiles } from './types';
import { isLocalItem } from './types';
import { haversineMiles } from './haversine';

/**
 * Build the swipe deck from raw items + the user's location + a radius.
 *
 * Rules:
 *  - National / affiliate items (isLocal: false) always appear, no distance.
 *  - Local items only appear if we know the user's location AND they're within
 *    `radiusMi`. Each surviving local item gets its computed distance attached.
 *  - If we don't yet know the user's location, local items are hidden (they'll
 *    reappear once a location is set) but national items still show so the deck
 *    is never empty.
 */
export function buildDeck(
  items: FurnitureItem[],
  userCoords: Coords | null,
  radiusMi: RadiusMiles,
): DeckItem[] {
  const deck: DeckItem[] = [];

  for (const item of items) {
    if (!isLocalItem(item)) {
      deck.push({ item, distanceMi: null });
      continue;
    }

    if (!userCoords) continue; // hide local items until we know where the user is

    const distanceMi = haversineMiles(userCoords, { lat: item.lat, lng: item.lng });
    if (distanceMi <= radiusMi) {
      deck.push({ item, distanceMi });
    }
  }

  return deck;
}
