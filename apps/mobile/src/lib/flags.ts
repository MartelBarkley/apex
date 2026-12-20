import { resolveFlags, type Flags } from '@apex/core';

/**
 * Expo only inlines EXPO_PUBLIC_* variables written out in full, so each one is listed here.
 * Set them in apps/mobile/.env (see .env.example) and restart `expo start`.
 */
export const flags: Flags = resolveFlags(process.env.EXPO_PUBLIC_APP_MODE, {
  home: process.env.EXPO_PUBLIC_FLAG_HOME,
  explore: process.env.EXPO_PUBLIC_FLAG_EXPLORE,
  work: process.env.EXPO_PUBLIC_FLAG_WORK,
  saved: process.env.EXPO_PUBLIC_FLAG_SAVED,
  profile: process.env.EXPO_PUBLIC_FLAG_PROFILE,
  create: process.env.EXPO_PUBLIC_FLAG_CREATE,
  messages: process.env.EXPO_PUBLIC_FLAG_MESSAGES,
  notifications: process.env.EXPO_PUBLIC_FLAG_NOTIFICATIONS,
  events: process.env.EXPO_PUBLIC_FLAG_EVENTS,
  waitlist: process.env.EXPO_PUBLIC_FLAG_WAITLIST,
  feedAutoFullscreen: process.env.EXPO_PUBLIC_FLAG_FEEDAUTOFULLSCREEN,
  devTools: process.env.EXPO_PUBLIC_FLAG_DEVTOOLS,
});

export const anyTabOn = flags.home || flags.explore || flags.work || flags.saved || flags.profile;
