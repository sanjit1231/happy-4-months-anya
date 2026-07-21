import furnitureData from '@/data/furniture.json';
import type { FurnitureItem } from './types';

/**
 * Single entry point for reading seed furniture. Keeping this behind a function
 * makes it trivial to swap the local JSON for a real API / DB fetch later
 * without touching the components. See README TODOs.
 */
export function getFurniture(): FurnitureItem[] {
  return furnitureData.items as FurnitureItem[];
}
