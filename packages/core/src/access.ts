/**
 * Who can do what. Everyone has the same access; only two protections remain (design doc, 2026-12-22):
 * measurements, and posting gigs. Pure functions so the API can enforce the same rules later.
 */
import type { Person } from './model';

/** Who a model has chosen to share measurements with: gigs they applied to, booking requests they accepted. */
export type MeasurementShares = { appliedTo: string[]; acceptedBookingsFrom: string[] };

/** The model; verified brands and agencies; anyone the model applied to or accepted a booking request from. */
export function canSeeMeasurements(viewer: Person, model: Person, shares: MeasurementShares): boolean {
  if (viewer.handle === model.handle) return true;
  if (viewer.verified && (viewer.kind === 'brand' || viewer.kind === 'agency')) return true;
  return shares.appliedTo.includes(viewer.handle) || shares.acceptedBookingsFrom.includes(viewer.handle);
}

/** Paid or unpaid, posting a gig needs verification. Anyone can apply to be verified. */
export function canPostGigs(viewer: Person): boolean {
  return viewer.verified === true;
}

/** The green Available dot, shown to the audience the person chose (default everyone). */
export function showAvailTo(viewer: Person, person: Person): boolean {
  if (person.availability !== 'available') return false;
  if (viewer.handle === person.handle) return true;
  const audience = person.availAudience ?? 'everyone';
  if (audience === 'everyone') return true;
  if (audience === 'verified') return viewer.verified === true;
  return false;
}

/** Anyone can apply to a gig except the person or brand who posted it. */
export function canApply(viewer: Person, poster: string): boolean {
  return viewer.handle !== poster;
}

/** Anyone can send a booking request to an individual with a line of work, except to themself. */
export function canRequestBooking(viewer: Person, target: Person): boolean {
  return viewer.handle !== target.handle && target.kind === 'person' && target.roles.length > 0;
}
