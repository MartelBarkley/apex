import { describe, expect, test } from 'vitest';
import { distanceKm, formatDistance, peopleNear, placeOf } from './places';
import type { Person } from './model';
import * as mock from './mock';

const mk = (handle: string, city: string, neighbourhood?: string): Person => ({ handle, name: handle, kind: 'person', roles: ['Designer'], city, neighbourhood, tone: 0 });

describe('distance', () => {
  test('Short North to German Village is a short drive', () => {
    const km = distanceKm(placeOf('Columbus', 'Short North')!, placeOf('Columbus', 'German Village')!);
    const label = formatDistance(km, 'us');
    expect(['1 mi', '2 mi', '3 mi', '4 mi']).toContain(label);
  });
  test('Columbus to Miami is over 1,000 km', () => {
    expect(distanceKm(placeOf('Columbus')!, placeOf('Miami')!)).toBeGreaterThan(1000);
  });
  test('under one mile reads "Under 1 mi"', () => expect(formatDistance(0.4, 'us')).toBe('Under 1 mi'));
  test('km elsewhere, rounded', () => expect(formatDistance(6.4, 'other')).toBe('6 km'));
  test('a city with a country suffix resolves to the city', () => expect(placeOf('Miami, FL')).toEqual(placeOf('Miami')));
});

describe('peopleNear', () => {
  const viewer = mk('me', 'Columbus', 'Short North');
  const people = [viewer, mk('far', 'Columbus', 'Clintonville'), mk('close', 'Columbus', 'Italian Village'), mk('miami', 'Miami')];

  test('only people in reach, nearest first, never the viewer', () => {
    expect(peopleNear(viewer, people).map((p) => p.handle)).toEqual(['close', 'far']);
  });
  test('a city with no one else gives an empty list, not another city', () => {
    expect(peopleNear(mk('solo', 'Orlando'), people)).toEqual([]);
  });
});

describe('sample data', () => {
  test('every person, post and gig city resolves to a place', () => {
    const cities = [...Object.values(mock.people), ...mock.posts, ...mock.gigs].map((x) => x.city);
    for (const c of cities) expect(placeOf(c), c).toBeDefined();
  });
});
