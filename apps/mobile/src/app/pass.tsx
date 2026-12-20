import React, { useState } from 'react';
import { ScrollView, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { mock } from '@apex/core';
import { Capsule, Caption, MediaPlaceholder, Text, radii, space, useTheme } from '@apex/ui';
import { NavBar, Wordmark } from '../components/chrome';
import { Screen } from '../components/Screen';
import { anyTabOn } from '../lib/flags';
import { useSession } from '../lib/session';

const EVENT_ID = 'miami-preview-2027';

/**
 * Feb 12 preview event: the app is the way in. Claim a pass, show the QR code at the door.
 * Claiming a pass also puts you on the APEX waitlist.
 * PROTOTYPE: the QR code is a drawn stand-in and nothing is sent anywhere yet (milestone M3).
 */
export default function Pass() {
  const { passClaimed, claimPass } = useSession();
  const insets = useSafeAreaInsets();
  const event = mock.findEvent(EVENT_ID)!;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const valid = name.trim().length > 1 && /.+@.+\..+/.test(email);

  return (
    <Screen kind="media">
      {anyTabOn ? <NavBar /> : <View style={{ height: insets.top + space.l }} />}
      <ScrollView contentContainerStyle={{ padding: space.l, paddingBottom: insets.bottom + space.xxl, gap: space.xl }}>
        {!anyTabOn ? <Wordmark size={22} /> : null}
        {passClaimed ? (
          <PassCard name={name || mock.me.name} />
        ) : (
          <>
            <MediaPlaceholder tone={event.tone} aspect={4 / 5} radius={radii.card} photo={event.photo} photoWidth={360}>
              <View style={{ flex: 1, justifyContent: 'flex-end', padding: space.xl, gap: space.s }}>
                <Caption tone="stone">{event.series}</Caption>
                <Text variant="display">{event.title}</Text>
                <Text variant="callout" tone="stone">
                  {event.dateLong} · {event.doors.split(' until')[0]}
                </Text>
              </View>
            </MediaPlaceholder>
            <Text variant="body" tone="stone">
              {event.intro}
            </Text>
            <View style={{ gap: space.m }}>
              <Field label="Name" value={name} onChange={setName} autoComplete="name" />
              <Field label="Email" value={email} onChange={setEmail} autoComplete="email" keyboard="email-address" />
              <Text variant="footnote" tone="ash">
                Your pass also adds you to the APEX waitlist. We'll email you when the app opens.
              </Text>
            </View>
            <Capsule
              title="Get my pass"
              kind="filled"
              size="large"
              disabled={!valid}
              onPress={() => {
                claimPass();
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              }}
            />
            <Capsule title="See the event" kind="plain" onPress={() => router.push(`/event/${EVENT_ID}`)} />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChange,
  autoComplete,
  keyboard,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  autoComplete: 'name' | 'email';
  keyboard?: 'email-address';
}) {
  const { c } = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="footnote" tone="stone">
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        accessibilityLabel={label}
        autoComplete={autoComplete}
        keyboardType={keyboard}
        autoCapitalize={keyboard ? 'none' : 'words'}
        placeholderTextColor={c.ash}
        style={{ height: 48, borderRadius: radii.tile, backgroundColor: c.surface, paddingHorizontal: space.l, color: c.text, fontFamily: 'Geist_400Regular', fontSize: 16 }}
      />
    </View>
  );
}

/** Stand-in QR: a seeded grid of squares so the pass reads right. The real code is a signed token (M3). */
function PassCard({ name }: { name: string }) {
  const { width } = useWindowDimensions();
  const size = Math.min(width - space.l * 4, 260);
  const cells = 25;
  const cell = size / cells;
  let seed = 7;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const finder = (x: number, y: number) =>
    [
      [0, 0],
      [cells - 7, 0],
      [0, cells - 7],
    ].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const finderOn = (x: number, y: number) => {
    const fx = x < 7 ? 0 : cells - 7;
    const fy = y < 7 ? 0 : cells - 7;
    const dx = x - fx;
    const dy = y - fy;
    return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
  };

  return (
    <View style={{ gap: space.l }}>
      <Text variant="largeTitle">You're in.</Text>
      <Text variant="body" tone="stone">
        Show this at the door on Fri 12 February. You're also on the APEX waitlist.
      </Text>
      <View style={{ backgroundColor: '#F5F5F7', borderRadius: radii.card, padding: space.xl, alignItems: 'center', gap: space.l }}>
        <View accessible accessibilityLabel="Entry QR code" style={{ width: size, height: size, flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: cells * cells }, (_, i) => {
            const x = i % cells;
            const y = Math.floor(i / cells);
            const on = finder(x, y) ? finderOn(x, y) : rand() > 0.5;
            return <View key={i} style={{ width: cell, height: cell, backgroundColor: on ? '#0A0A0B' : 'transparent' }} />;
          })}
        </View>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text variant="headline" style={{ color: '#0A0A0B' }}>
            {name}
          </Text>
          <Text variant="footnote" style={{ color: '#4A4A52' }}>
            APEX Preview · Miami · 1 guest
          </Text>
        </View>
      </View>
      <Capsule title="Add to Wallet" kind="tint" size="large" />
    </View>
  );
}
