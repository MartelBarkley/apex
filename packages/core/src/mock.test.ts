import { describe, expect, test } from 'vitest';
import * as mock from './mock';
import { peopleNear } from './places';

describe('Columbus sample cast', () => {
  test('Jalen has worked with at least three people', () => {
    expect(mock.workedWith('jalenbrooks').length).toBeGreaterThanOrEqual(3);
  });
  test('Jalen has at least seven people near him', () => {
    expect(peopleNear(mock.people.jalenbrooks, Object.values(mock.people)).length).toBeGreaterThanOrEqual(7);
  });
  test('the Columbus cast includes a fabric seller', () => {
    const near = peopleNear(mock.people.jalenbrooks, Object.values(mock.people));
    expect(near.some((p) => p.roles.includes('Fabric and textiles'))).toBe(true);
  });
});

describe('personas', () => {
  test('every persona is a real person with a following list', () => {
    for (const handle of Object.values(mock.PERSONAS)) {
      expect(mock.people[handle]).toBeDefined();
      expect(Array.isArray(mock.followingOf(handle))).toBe(true);
    }
  });
  test('the brand persona is a verified brand', () => {
    const b = mock.people[mock.PERSONAS.brand];
    expect(b.kind).toBe('brand');
    expect(b.verified).toBe(true);
  });
});

describe('measurementShares', () => {
  test('Ama shares with posters of gigs she applied to that are still open', () => {
    const shares = mock.measurementShares('amaowusu');
    expect(shares.appliedTo).toContain(mock.findGig('ss27-lookbook')!.poster);
    expect(shares.appliedTo).not.toContain(mock.findGig('resort-catalogue')!.poster);
  });
  test('someone with no applications shares with no one', () => {
    expect(mock.measurementShares('jalenbrooks')).toEqual({ appliedTo: [], acceptedBookingsFrom: [] });
  });
});

describe('per-viewer work state', () => {
  test('applications belong to their applicant', () => {
    expect(mock.applicationsOf('amaowusu').length).toBe(4);
    expect(mock.applicationsOf('casaferro')).toEqual([]);
    expect(mock.applicationsOf('jalenbrooks')).toEqual([]);
  });
  test('gig status is per viewer: Applied for Ama, open for Jalen and the poster', () => {
    const g = mock.findGig('ss27-lookbook')!;
    expect(mock.gigStatusFor(g, 'amaowusu')).toBe('applied');
    expect(mock.gigStatusFor(g, 'jalenbrooks')).toBe('open');
    expect(mock.gigStatusFor(g, 'casaferro')).toBe('open');
    expect(mock.gigStatusFor(mock.findGig('resort-catalogue')!, 'amaowusu')).toBe('closed');
  });
  test('sample gigs carry no viewer-specific status', () => {
    for (const g of mock.gigs) expect(g.status === 'applied' || g.status === 'closed').toBe(false);
  });
});

describe('following feed', () => {
  test("Jalen's following feed is posts by people he follows", () => {
    const feed = mock.followingFeedOf('jalenbrooks');
    expect(feed.length).toBeGreaterThan(0);
    for (const p of feed) expect(mock.followingOf('jalenbrooks')).toContain(p.author);
  });
});

describe('bookings', () => {
  test('bookings belong to the person booked', () => {
    expect(mock.bookingsOf('amaowusu').length).toBe(2);
    expect(mock.bookingsOf('casaferro')).toEqual([]);
  });
});
