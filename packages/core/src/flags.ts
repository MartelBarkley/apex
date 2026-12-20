/**
 * Feature flags: switch whole sections of the app on and off without a code change.
 *
 * Set APP_MODE to pick a preset, then override single flags. In the Expo app these come from
 * EXPO_PUBLIC_APP_MODE and EXPO_PUBLIC_FLAG_<NAME> (for example EXPO_PUBLIC_FLAG_WORK=off).
 */

export const FLAG_NAMES = [
  'home',
  'explore',
  'work',
  'saved',
  'profile',
  'create',
  'messages',
  'notifications',
  'events',
  'waitlist',
  'feedAutoFullscreen',
  'devTools',
] as const;

export type FlagName = (typeof FLAG_NAMES)[number];
export type Flags = Record<FlagName, boolean>;
export type AppMode = 'full' | 'preview';

const all = (on: boolean): Flags => Object.fromEntries(FLAG_NAMES.map((n) => [n, on])) as Flags;

export const PRESETS: Record<AppMode, Flags> = {
  /** Everything built so far. */
  full: { ...all(true) },
  /** Feb 12 preview event: get a pass, join the waitlist, see the event. Nothing else. */
  preview: { ...all(false), events: true, waitlist: true },
};

const parseBool = (v: string | undefined): boolean | undefined => {
  if (v == null || v === '') return undefined;
  const s = v.trim().toLowerCase();
  if (['1', 'true', 'on', 'yes'].includes(s)) return true;
  if (['0', 'false', 'off', 'no'].includes(s)) return false;
  return undefined;
};

/**
 * @param mode raw APP_MODE value; anything unknown falls back to "full"
 * @param overrides raw per-flag values keyed by flag name
 */
export function resolveFlags(mode: string | undefined, overrides: Partial<Record<FlagName, string | undefined>> = {}): Flags {
  const preset = PRESETS[(mode as AppMode) in PRESETS ? (mode as AppMode) : 'full'];
  const flags = { ...preset };
  for (const name of FLAG_NAMES) {
    const v = parseBool(overrides[name]);
    if (v !== undefined) flags[name] = v;
  }
  return flags;
}

/** Tunables that are easy to change in one place. */
export const tuning = {
  /** How long a post must sit still on screen before it opens full screen. */
  feedDwellMs: 1500,
  /** Share of a post that must be visible to count as "staying on it". */
  feedDwellVisiblePercent: 80,
} as const;
