import { describe, expect, test } from 'vitest';
import { canApply, canPostGigs, canRequestBooking, canSeeMeasurements, showAvailTo } from './access';
import type { Person } from './model';

const mk = (handle: string, extra: Partial<Person> = {}): Person => ({ handle, name: handle, kind: 'person', roles: [], city: 'Miami', tone: 0, ...extra });

const model = mk('model', { roles: ['Model'], availability: 'available' });
const noShares = { appliedTo: [], acceptedBookingsFrom: [] };

describe('canSeeMeasurements', () => {
  test('the model sees their own', () => expect(canSeeMeasurements(model, model, noShares)).toBe(true));
  test('a verified brand sees them', () => expect(canSeeMeasurements(mk('b', { kind: 'brand', verified: true }), model, noShares)).toBe(true));
  test('a verified agency sees them', () => expect(canSeeMeasurements(mk('a', { kind: 'agency', verified: true }), model, noShares)).toBe(true));
  test('an unverified brand does not', () => expect(canSeeMeasurements(mk('b', { kind: 'brand', verified: false }), model, noShares)).toBe(false));
  test('a verified photographer does not', () =>
    expect(canSeeMeasurements(mk('p', { roles: ['Photographer'], verified: true }), model, noShares)).toBe(false));
  test('someone the model applied to sees them', () =>
    expect(canSeeMeasurements(mk('p'), model, { appliedTo: ['p'], acceptedBookingsFrom: [] })).toBe(true));
  test('someone whose booking request the model accepted sees them', () =>
    expect(canSeeMeasurements(mk('p'), model, { appliedTo: [], acceptedBookingsFrom: ['p'] })).toBe(true));
  test('anyone else does not', () => expect(canSeeMeasurements(mk('x'), model, noShares)).toBe(false));
});

describe('canPostGigs', () => {
  test('a verified person can', () => expect(canPostGigs(mk('p', { verified: true }))).toBe(true));
  test('a verified brand can', () => expect(canPostGigs(mk('b', { kind: 'brand', verified: true }))).toBe(true));
  test('an unverified brand cannot', () => expect(canPostGigs(mk('b', { kind: 'brand' }))).toBe(false));
});

describe('showAvailTo', () => {
  const viewer = mk('v');
  test('default audience shows to an unverified person', () => expect(showAvailTo(viewer, model)).toBe(true));
  test('verified audience hides from an unverified person', () => expect(showAvailTo(viewer, { ...model, availAudience: 'verified' })).toBe(false));
  test('verified audience shows to a verified person', () =>
    expect(showAvailTo(mk('v', { verified: true }), { ...model, availAudience: 'verified' })).toBe(true));
  test('nobody audience hides from others', () => expect(showAvailTo(mk('v', { verified: true }), { ...model, availAudience: 'nobody' })).toBe(false));
  test('nobody audience still shows to self', () => expect(showAvailTo(model, { ...model, availAudience: 'nobody' })).toBe(true));
  test('not available hides from everyone', () => expect(showAvailTo(viewer, { ...model, availability: 'open' })).toBe(false));
});

describe('canRequestBooking', () => {
  test('not yourself', () => expect(canRequestBooking(model, model)).toBe(false));
  test('not a brand', () => expect(canRequestBooking(mk('v'), mk('b', { kind: 'brand', roles: ['Designer'] }))).toBe(false));
  test('not someone with no line of work', () => expect(canRequestBooking(mk('v'), mk('f'))).toBe(false));
  test('anyone can request a person with a line of work', () => expect(canRequestBooking(mk('v'), model)).toBe(true));
});

describe('canApply', () => {
  test('the poster cannot apply to their own gig', () => expect(canApply(mk('casaferro', { kind: 'brand' }), 'casaferro')).toBe(false));
  test('anyone else can', () => expect(canApply(mk('v'), 'casaferro')).toBe(true));
});
