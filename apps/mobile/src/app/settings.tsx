import React from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { FLAG_NAMES } from '@apex/core';
import { Group, Hairline, Segmented, Text, space, useAppearance, useTheme } from '@apex/ui';
import { NavBar } from '../components/chrome';
import { Screen } from '../components/Screen';
import { flags } from '../lib/flags';
import { useSession, type ViewerKind } from '../lib/session';

export default function Settings() {
  return (
    <Screen kind="text">
      <NavBar title="Settings" />
      <Body />
    </Screen>
  );
}

function Row({ label, value, children, onPress }: { label: string; value?: string; children?: React.ReactNode; onPress?: () => void }) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={{ minHeight: 48, paddingHorizontal: space.l, flexDirection: 'row', alignItems: 'center', gap: space.m }}
    >
      <Text variant="body" style={{ flex: 1 }}>
        {label}
      </Text>
      {value ? (
        <Text variant="body" tone="ash">
          {value}
        </Text>
      ) : null}
      {children}
    </Pressable>
  );
}

function Body() {
  const { c } = useTheme();
  const { pref, setPref } = useAppearance();
  const { viewer, setViewer, autoFullscreen, setAutoFullscreen } = useSession();
  return (
    <ScrollView contentContainerStyle={{ padding: space.l, gap: space.xl, paddingBottom: space.xxxl }}>
      <View style={{ gap: space.s }}>
        <Text variant="footnote" tone="ash">
          Appearance
        </Text>
        <Segmented
          label="Work and Messages appearance"
          value={pref}
          onChange={setPref}
          options={[
            { value: 'system', label: 'Match phone' },
            { value: 'dark', label: 'Always dark' },
          ]}
        />
        <Text variant="footnote" tone="ash">
          The feed, profiles and viewers are always dark.
        </Text>
      </View>

      <Group>
        <Row label="Open posts full screen when I pause">
          <Switch
            value={autoFullscreen}
            onValueChange={setAutoFullscreen}
            accessibilityLabel="Open posts full screen when I pause"
            trackColor={{ true: c.accent, false: c.raised }}
            thumbColor="#FFFFFF"
          />
        </Row>
      </Group>

      {flags.devTools ? (
        <>
          <View style={{ gap: space.s }}>
            <Text variant="footnote" tone="ash">
              Prototype: view the app as
            </Text>
            <Segmented<ViewerKind>
              label="View the app as"
              value={viewer}
              onChange={setViewer}
              options={[
                { value: 'creative', label: 'Creative' },
                { value: 'brand', label: 'Verified brand' },
                { value: 'fan', label: 'Fan' },
              ]}
            />
            <Text variant="footnote" tone="ash">
              Verified brands see the Available dot, measurements and Request booking. Creatives and fans don't.
            </Text>
          </View>
          <Group>
            <Row label="Component catalog" value="Open" onPress={() => router.push('/dev/catalog')} />
            <Hairline inset={space.l} />
            <Row label="Feb 12 pass" value="Open" onPress={() => router.push('/pass')} />
          </Group>
          <View style={{ gap: space.s }}>
            <Text variant="footnote" tone="ash">
              Feature flags (set in apps/mobile/.env, then restart)
            </Text>
            <Group>
              {FLAG_NAMES.map((n, i) => (
                <View key={n}>
                  {i > 0 ? <Hairline inset={space.l} /> : null}
                  <Row label={n} value={flags[n] ? 'On' : 'Off'} />
                </View>
              ))}
            </Group>
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}
