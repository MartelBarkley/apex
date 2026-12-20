import React from 'react';
import { Redirect, usePathname } from 'expo-router';
import type { FlagName } from '@apex/core';
import { anyTabOn, flags } from './flags';

/** Pages outside the tabs, and the flag each one needs. A switched-off page can't be reached by link either. */
const RULES: [prefix: string, needs: FlagName[]][] = [
  ['/messages', ['messages']],
  ['/thread', ['messages']],
  ['/notifications', ['notifications']],
  ['/create', ['create']],
  ['/post', ['home', 'explore', 'saved', 'profile']],
  ['/viewer', ['home']],
  ['/person', ['home', 'explore', 'profile']],
  ['/gig', ['work', 'home']],
  ['/event', ['events']],
  ['/pass', ['events', 'waitlist']],
  ['/dev', ['devTools']],
  ['/settings', ['profile', 'devTools']],
];

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const rule = RULES.find(([prefix]) => path === prefix || path.startsWith(prefix + '/'));
  if (rule && !rule[1].some((f) => flags[f])) {
    return <Redirect href={anyTabOn ? '/' : '/pass'} />;
  }
  return <>{children}</>;
}
