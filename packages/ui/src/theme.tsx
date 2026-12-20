import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { palettes, type ColorScheme, type Palette } from './tokens';

/**
 * Light and dark rule (decision 4, wireframe 13):
 * - "media" surfaces (Home, Explore, Saved, profiles, posts, viewers, events) are always dark.
 * - "text" surfaces (Work, Messages, notifications, forms, settings) follow the phone,
 *   unless the person picked "Always dark" in Appearance.
 */
export type SurfaceKind = 'media' | 'text';
export type AppearancePref = 'system' | 'dark';

type AppearanceCtx = { pref: AppearancePref; setPref: (p: AppearancePref) => void };
const AppearanceContext = createContext<AppearanceCtx>({ pref: 'system', setPref: () => {} });

export function AppearanceProvider({ children, initial = 'system' }: { children: React.ReactNode; initial?: AppearancePref }) {
  const [pref, setPref] = useState<AppearancePref>(initial);
  const value = useMemo(() => ({ pref, setPref }), [pref]);
  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export const useAppearance = () => useContext(AppearanceContext);

export type Theme = { scheme: ColorScheme; c: Palette; surface: SurfaceKind };
const ThemeContext = createContext<Theme>({ scheme: 'dark', c: palettes.dark, surface: 'media' });

/** Resolve which scheme a surface kind gets right now. */
export function useSchemeFor(surface: SurfaceKind): ColorScheme {
  const system = useColorScheme();
  const { pref } = useAppearance();
  if (surface === 'media' || pref === 'dark') return 'dark';
  return system === 'light' ? 'light' : 'dark';
}

/** Wrap a screen (or part of one) to set its surface kind. */
export function Surface({ kind, children }: { kind: SurfaceKind; children: React.ReactNode }) {
  const scheme = useSchemeFor(kind);
  const value = useMemo(() => ({ scheme, c: palettes[scheme], surface: kind }), [scheme, kind]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * The current surface's colors. A screen component sits outside the Surface it renders, so it
 * passes its own kind (useTheme('text')) to get the colors its children will see.
 */
export function useTheme(kind?: SurfaceKind): Theme {
  const ctx = useContext(ThemeContext);
  const scheme = useSchemeFor(kind ?? ctx.surface);
  return kind ? { scheme, c: palettes[scheme], surface: kind } : ctx;
}
