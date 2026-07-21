import type { Coords } from './types';

/**
 * Static ZIP -> lat/lng lookup for MVP.
 *
 * These are clustered around Austin, TX (the same area the seed local-seller
 * listings sit in) so the 20-mile filter has something real to filter.
 *
 * TODO: swap this table for a real geocoding API (e.g. Census Geocoder,
 * Mapbox, or Google Geocoding) so any ZIP / address resolves. See README.
 */
export const ZIP_TABLE: Record<string, Coords> = {
  // Austin, TX metro
  '78701': { lat: 30.2711, lng: -97.7437 }, // Downtown Austin
  '78702': { lat: 30.2624, lng: -97.7143 }, // East Austin
  '78703': { lat: 30.2915, lng: -97.7684 }, // Tarrytown
  '78704': { lat: 30.2426, lng: -97.7688 }, // South Congress
  '78705': { lat: 30.2939, lng: -97.7385 }, // UT / North Campus
  '78745': { lat: 30.2075, lng: -97.7996 }, // South Austin
  '78751': { lat: 30.3062, lng: -97.7222 }, // Hyde Park
  '78753': { lat: 30.3739, lng: -97.6689 }, // North Austin
  '78758': { lat: 30.3902, lng: -97.7099 }, // The Domain area
  '78660': { lat: 30.4438, lng: -97.6011 }, // Pflugerville
  '78664': { lat: 30.5083, lng: -97.6789 }, // Round Rock (south)
  '78681': { lat: 30.5266, lng: -97.6944 }, // Round Rock (north) — ~20 mi edge
  // A far-away control ZIP so denials/edges are testable.
  '10001': { lat: 40.7506, lng: -73.9971 }, // New York, NY (far from Austin)
};

export function lookupZip(zip: string): Coords | null {
  return ZIP_TABLE[zip.trim()] ?? null;
}

export const SUPPORTED_ZIPS = Object.keys(ZIP_TABLE);
