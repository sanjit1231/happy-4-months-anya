// Shared domain types for Loveseat.

/** A national retailer / affiliate item. No location — always shows in the deck. */
export interface NationalItem {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  retailer: string;
  affiliateUrl: string;
  isLocal: false;
}

/** A local seller / maker listing. Has coordinates so it can be distance-filtered. */
export interface LocalItem {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  sellerName: string;
  contactUrl: string;
  isLocal: true;
  lat: number;
  lng: number;
}

export type FurnitureItem = NationalItem | LocalItem;

/** A furniture item after distance has been computed for the current user location. */
export interface DeckItem {
  item: FurnitureItem;
  /** Distance in miles from the user, only present for local items when we know the user's location. */
  distanceMi: number | null;
}

export interface Coords {
  lat: number;
  lng: number;
}

export type RadiusMiles = 10 | 20 | 50;

/** Persisted swipe stats + liked item ids. */
export interface SwipeStats {
  total: number;
  right: number;
  left: number;
  likedIds: string[];
}

export function isLocalItem(item: FurnitureItem): item is LocalItem {
  return item.isLocal === true;
}
