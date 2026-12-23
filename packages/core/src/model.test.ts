import { describe, expect, test } from 'vitest';
import { MAKER_ROLES } from './model';
import * as mock from './mock';

describe('one kind of person account', () => {
  test("no person has kind 'fan' or 'creative'", () => {
    for (const p of Object.values(mock.people)) {
      expect(['person', 'brand', 'agency', 'apex']).toContain(p.kind);
    }
  });
});

describe('maker roles', () => {
  test('MAKER_ROLES has the eight spec roles in order', () => {
    expect(MAKER_ROLES).toEqual([
      'Fabric and textiles',
      'Trims and notions',
      'Pattern maker',
      'Sewing and production',
      'Tailor',
      'Printing and dyeing',
      'Equipment rental',
      'Studio space',
    ]);
  });
});

describe('threads', () => {
  test('every thread message has a type and every thread says who started it', () => {
    for (const t of mock.threads) {
      expect(['me', 'them']).toContain(t.startedBy);
      for (const m of t.messages) expect(['text', 'booking', 'listing']).toContain(m.type);
    }
  });
});
