/**
 * Coarse places for "near you". City centres and neighbourhood centres only, never addresses.
 * The API will replace this table with geocoded cities; the functions stay.
 */
import type { Person } from './model';

export type LatLng = { lat: number; lng: number };
export type Place = LatLng & { region: 'us' | 'other'; currency: string };

const us = (lat: number, lng: number): Place => ({ lat, lng, region: 'us', currency: 'USD' });
const other = (lat: number, lng: number, currency: string): Place => ({ lat, lng, region: 'other', currency });

/** Keyed "<City>" and "<Neighbourhood>, <City>". */
export const PLACES: Record<string, Place> = {
  Columbus: us(39.9612, -82.9988),
  'Short North, Columbus': us(39.9789, -83.0035),
  'Italian Village, Columbus': us(39.9772, -82.9952),
  'German Village, Columbus': us(39.9469, -82.9947),
  'Clintonville, Columbus': us(40.0393, -83.0177),
  'Franklinton, Columbus': us(39.9580, -83.0280),
  'Olde Towne East, Columbus': us(39.9625, -82.9705),
  Miami: us(25.7617, -80.1918),
  Orlando: us(28.5384, -81.3789),
  Atlanta: us(33.749, -84.388),
  Houston: us(29.7604, -95.3698),
  'Los Angeles': us(34.0522, -118.2437),
  'New York': us(40.7128, -74.006),
  London: other(51.5072, -0.1276, 'GBP'),
  Paris: other(48.8566, 2.3522, 'EUR'),
  Lagos: other(6.5244, 3.3792, 'NGN'),
  Accra: other(5.6037, -0.187, 'GHS'),
};

/** "Miami, FL" and "Lagos, NG" resolve to their city. Neighbourhood first, then the city centre. */
export function placeOf(city: string, neighbourhood?: string): Place | undefined {
  const c = city.split(',')[0].trim();
  return (neighbourhood && PLACES[`${neighbourhood}, ${c}`]) || PLACES[c];
}

export function distanceKm(a: LatLng, b: LatLng): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Miles for US viewers, km elsewhere. */
export function formatDistance(km: number, region: 'us' | 'other'): string {
  const unit = region === 'us' ? 'mi' : 'km';
  const n = region === 'us' ? km / 1.609344 : km;
  return n < 1 ? `Under 1 ${unit}` : `${Math.round(n)} ${unit}`;
}

export const placeOfPerson = (p: Person) => placeOf(p.city, p.neighbourhood);

/** Distance in km between two people, or Infinity when either place is unknown. */
export function kmBetween(a: Person, b: Person): number {
  const pa = placeOfPerson(a);
  const pb = placeOfPerson(b);
  return pa && pb ? distanceKm(pa, pb) : Infinity;
}

/** People within reach of the viewer, nearest first. Never the viewer, never a fallback city. */
export function peopleNear(viewer: Person, people: Person[], maxKm = 50): Person[] {
  return people
    .filter((p) => p.handle !== viewer.handle)
    .map((p) => ({ p, km: kmBetween(viewer, p) }))
    .filter((x) => x.km <= maxKm)
    .sort((a, b) => a.km - b.km)
    .map((x) => x.p);
}
