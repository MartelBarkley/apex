import React from 'react';
import { Animated, Platform } from 'react-native';
import { Redirect, Tabs } from 'expo-router';
import { palettes, tick, usePop, useSchemeFor } from '@apex/ui';
import { BookmarkSimple, Briefcase, House, MagnifyingGlass, User } from '../../components/icons';
import { anyTabOn, flags } from '../../lib/flags';

/** The chosen tab's icon fills and pops, so switching feels like a press, not a repaint. */
function TabIcon({ Icon, focused, color }: { Icon: typeof House; focused: boolean; color: string }) {
  const pop = usePop(focused);
  return (
    <Animated.View style={pop}>
      <Icon size={26} color={color} weight={focused ? 'fill' : 'regular'} />
    </Animated.View>
  );
}

/**
 * Bottom tabs: Home, Explore, Work (centre), Saved, Profile.
 * A tab whose feature flag is off is hidden. With every tab off (preview mode), the app opens on the event pass.
 */
export default function TabLayout() {
  const textScheme = useSchemeFor('text');
  if (!anyTabOn) return <Redirect href="/pass" />;

  const dark = palettes.dark;
  const work = palettes[textScheme];
  const barStyle = (p: typeof dark) => ({
    backgroundColor: p.ink,
    borderTopColor: p.line,
    borderTopWidth: 0.5,
    height: Platform.OS === 'android' ? 72 : 84,
    paddingTop: 6,
  });
  const icon =
    (Icon: typeof House) =>
    ({ focused, color }: { focused: boolean; color: unknown }) => <TabIcon Icon={Icon} focused={focused} color={color as string} />;

  return (
    <Tabs
      screenListeners={{ tabPress: tick }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: dark.text,
        tabBarInactiveTintColor: dark.ash,
        tabBarStyle: barStyle(dark),
        tabBarLabelStyle: { fontFamily: 'Geist_500Medium', fontSize: 10 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', href: flags.home ? undefined : null, tabBarIcon: icon(House) }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', href: flags.explore ? undefined : null, tabBarIcon: icon(MagnifyingGlass) }} />
      <Tabs.Screen
        name="work"
        options={{
          title: 'Work',
          href: flags.work ? undefined : null,
          tabBarIcon: icon(Briefcase),
          // Work follows the phone's light or dark setting, so its tab bar does too.
          tabBarStyle: barStyle(work),
          tabBarActiveTintColor: work.text,
          tabBarInactiveTintColor: work.ash,
        }}
      />
      <Tabs.Screen name="saved" options={{ title: 'Saved', href: flags.saved ? undefined : null, tabBarIcon: icon(BookmarkSimple) }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', href: flags.profile ? undefined : null, tabBarIcon: icon(User) }} />
    </Tabs>
  );
}
