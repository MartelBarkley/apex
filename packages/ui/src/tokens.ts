/**
 * APEX design tokens.
 *
 * Every value here is a PLACEHOLDER until APEX sends its brand colors, fonts and logo
 * (see "Placeholders" in CLAUDE.md). Swap values here only; components read tokens, never hex codes.
 */

export type ColorScheme = 'dark' | 'light';

export type Palette = {
  ink: string; // app background
  surface: string; // grouped cells, cards, sheets
  raised: string; // capsule fill, inputs, selected segment
  line: string; // separators
  placeholder: string; // media placeholder base
  text: string;
  stone: string; // secondary text
  ash: string; // tertiary text
  accent: string; // the one conversion action per screen
  onAccent: string; // label on a filled accent button
  avail: string; // Available dot only, never small text
  alert: string;
  material: string; // bars over content
  scrim: string;
};

export const palettes: Record<ColorScheme, Palette> = {
  dark: {
    ink: '#0A0A0B',
    surface: '#1C1C1E',
    raised: '#2C2C2E',
    line: 'rgba(84, 84, 88, 0.6)',
    placeholder: '#161618',
    text: '#F5F5F7',
    stone: '#B4B4BB',
    ash: '#98989F',
    accent: '#6E8BFF',
    onAccent: '#0A0A0B',
    avail: '#30D158',
    alert: '#FF6B5E',
    material: 'rgba(22, 22, 24, 0.96)',
    scrim: 'rgba(0, 0, 0, 0.55)',
  },
  light: {
    ink: '#FFFFFF',
    surface: '#F2F2F7',
    raised: '#E5E5EA',
    line: 'rgba(60, 60, 67, 0.29)',
    placeholder: '#D8D8DE',
    text: '#0A0A0B',
    stone: '#4A4A52',
    ash: '#6C6C73',
    accent: '#2F4FE0',
    onAccent: '#FFFFFF',
    avail: '#1E8E3E',
    alert: '#B42318',
    material: 'rgba(249, 249, 251, 0.96)',
    scrim: 'rgba(0, 0, 0, 0.4)',
  },
};

export const radii = {
  card: 22, // story cards, heroes in cards
  tile: 14, // media tiles, grouped lists, inputs, sheets
  thumb: 10, // thumbnails
  squircle: 0.22, // brand logos, as a fraction of size
  capsule: 999, // buttons, chips, segmented controls
} as const;

/**
 * Motion. PLACEHOLDER like the rest: tune here, never in components.
 * Everything that moves answers a touch; nothing loops on its own. Reduced motion turns springs off.
 */
export const motion = {
  /** How far things sink under a finger. Small: felt more than seen, the way iOS does it. */
  press: { button: 0.97, icon: 0.9, tile: 0.985 },
  /** Springs are critically damped: they settle without overshoot or wobble. */
  pressSpring: { speed: 40, bounciness: 0 },
  releaseSpring: { speed: 24, bounciness: 0 },
  /** A confirmation (like, save, selected tab): a slight swell, no bounce. */
  pop: { speed: 20, bounciness: 2 },
  /** How far a confirmation swells from. */
  popFrom: 0.85,
  /** Things that slide to a new place (segment indicator). */
  slide: { speed: 20, bounciness: 0 },
  /** Double-tap window on media. */
  doubleTapMs: 260,
  /** Fade for photos as they arrive. */
  imageFadeMs: 260,
} as const;

/** 8pt grid with a 4pt half step. */
export const space = { xxs: 2, xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

/** Minimum touch area. iOS 44pt, Android 48dp. */
export const touch = { ios: 44, android: 48 } as const;

export const fonts = {
  sans: { regular: 'Geist_400Regular', medium: 'Geist_500Medium', semibold: 'Geist_600SemiBold', bold: 'Geist_700Bold' },
  serif: { medium: 'CormorantGaramond_500Medium', semibold: 'CormorantGaramond_600SemiBold', italic: 'CormorantGaramond_500Medium_Italic' },
} as const;

/** Type scale. Interface speaks Apple (grotesk); content speaks magazine (serif). */
export const type = {
  largeTitle: { fontFamily: fonts.sans.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.6 },
  title: { fontFamily: fonts.sans.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  headline: { fontFamily: fonts.sans.semibold, fontSize: 16, lineHeight: 21, letterSpacing: -0.2 },
  body: { fontFamily: fonts.sans.regular, fontSize: 15, lineHeight: 21, letterSpacing: -0.1 },
  callout: { fontFamily: fonts.sans.medium, fontSize: 14, lineHeight: 19 },
  footnote: { fontFamily: fonts.sans.regular, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.sans.medium, fontSize: 11, lineHeight: 14, letterSpacing: 0.6 },
  // Editorial voice: only for what people made or published.
  display: { fontFamily: fonts.serif.medium, fontSize: 40, lineHeight: 42, letterSpacing: -0.4 },
  postTitle: { fontFamily: fonts.serif.medium, fontSize: 26, lineHeight: 30 },
  storyTitle: { fontFamily: fonts.serif.semibold, fontSize: 30, lineHeight: 32 },
} as const;

export type TypeVariant = keyof typeof type;
